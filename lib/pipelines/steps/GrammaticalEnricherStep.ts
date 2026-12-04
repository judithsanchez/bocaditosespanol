import {mergeGrammarResults} from '../GrammarResultAssembly';
import {BatchStepOptions, resolveBatchSizes, validateBatchSize} from '../ContentBatching';
import type {PipelineStep} from '../../types/legacyProcessing';
import {ContentProcessingContext} from '../../types/legacyProcessing';
import {PartOfSpeech} from '@/lib/types/partsOfSpeech';
import {TokenType, WordToken, Token} from '@/lib/types/token';
import {Logger} from '../../utils/index';
import {GenericAIEnricher} from '../../utils';
import {
	PartOfSpeechSchemaFactory,
	SystemInstructionFactory,
} from '../../factories';
import {BatchProcessor} from '../../utils/BatchProcessor';
import {AIProviderFactory} from '../../factories/index';
import {
	ACTIVE_PROVIDER,
	AIStepType,
	PROVIDER_BATCH_CONFIGS,
} from '../../config/AIConfig';

export class GrammaticalEnricherStep
	implements PipelineStep<ContentProcessingContext>
{
	private readonly logger = new Logger('GrammaticalEnricherStep');
	private readonly enricher: GenericAIEnricher;
	private readonly batchProcessor: BatchProcessor<WordToken>;

	constructor(private readonly batchOptions: BatchStepOptions = {}) {
		validateBatchSize(batchOptions.batchSize ?? resolveBatchSizes().grammar);
		const provider = AIProviderFactory.getInstance().getProvider(
			AIStepType.GRAMMATICAL_ENRICHER,
		);
		this.enricher = new GenericAIEnricher(provider);
		const batchConfig = PROVIDER_BATCH_CONFIGS[ACTIVE_PROVIDER.type];
		this.batchProcessor = new BatchProcessor(batchConfig);
	}

	async process(
		context: ContentProcessingContext,
	): Promise<ContentProcessingContext> {
		this.logger.start('process');

		this.logger.info('Starting grammatical enrichment', {
			tokensToProcess: context.tokens.enriched.length,
			firstToken: context.tokens.enriched[0]?.content,
			lastToken:
				context.tokens.enriched[context.tokens.enriched.length - 1]?.content,
		});

		const enrichedTokens = context.tokens.enriched;

		const enrichmentQueue = [
			{
				type: PartOfSpeech.Verb,
				tokens: this.filterSensesByType(enrichedTokens, PartOfSpeech.Verb),
				getSchema: PartOfSpeechSchemaFactory.createVerbSchema,
				getInstruction: SystemInstructionFactory.createVerbInstruction,
			},
			{
				type: PartOfSpeech.Noun,
				tokens: this.filterSensesByType(enrichedTokens, PartOfSpeech.Noun),
				getSchema: PartOfSpeechSchemaFactory.createNounSchema,
				getInstruction: SystemInstructionFactory.createNounInstruction,
			},
			{
				type: PartOfSpeech.Adjective,
				tokens: this.filterSensesByType(enrichedTokens, PartOfSpeech.Adjective),
				getSchema: PartOfSpeechSchemaFactory.createAdjectiveSchema,
				getInstruction: SystemInstructionFactory.createAdjectiveInstruction,
			},
			{
				type: PartOfSpeech.Adverb,
				tokens: this.filterSensesByType(enrichedTokens, PartOfSpeech.Adverb),
				getSchema: PartOfSpeechSchemaFactory.createAdverbSchema,
				getInstruction: SystemInstructionFactory.createAdverbInstruction,
			},
			{
				type: PartOfSpeech.Article,
				tokens: this.filterSensesByType(enrichedTokens, PartOfSpeech.Article),
				getSchema: PartOfSpeechSchemaFactory.createArticleSchema,
				getInstruction: SystemInstructionFactory.createArticleInstruction,
			},
			{
				type: PartOfSpeech.Conjunction,
				tokens: this.filterSensesByType(
					enrichedTokens,
					PartOfSpeech.Conjunction,
				),
				getSchema: PartOfSpeechSchemaFactory.createConjunctionSchema,
				getInstruction: SystemInstructionFactory.createConjunctionInstruction,
			},
			{
				type: PartOfSpeech.Determiner,
				tokens: this.filterSensesByType(
					enrichedTokens,
					PartOfSpeech.Determiner,
				),
				getSchema: PartOfSpeechSchemaFactory.createDeterminerSchema,
				getInstruction: SystemInstructionFactory.createDeterminerInstruction,
			},
			{
				type: PartOfSpeech.Interjection,
				tokens: this.filterSensesByType(
					enrichedTokens,
					PartOfSpeech.Interjection,
				),
				getSchema: PartOfSpeechSchemaFactory.createInterjectionSchema,
				getInstruction: SystemInstructionFactory.createInterjectionInstruction,
			},
			{
				type: PartOfSpeech.Numeral,
				tokens: this.filterSensesByType(enrichedTokens, PartOfSpeech.Numeral),
				getSchema: PartOfSpeechSchemaFactory.createNumeralSchema,
				getInstruction: SystemInstructionFactory.createNumeralInstruction,
			},
			{
				type: PartOfSpeech.Preposition,
				tokens: this.filterSensesByType(
					enrichedTokens,
					PartOfSpeech.Preposition,
				),
				getSchema: PartOfSpeechSchemaFactory.createPrepositionSchema,
				getInstruction: SystemInstructionFactory.createPrepositionInstruction,
			},
			{
				type: PartOfSpeech.Pronoun,
				tokens: this.filterSensesByType(enrichedTokens, PartOfSpeech.Pronoun),
				getSchema: PartOfSpeechSchemaFactory.createPronounSchema,
				getInstruction: SystemInstructionFactory.createPronounInstruction,
			},
		];

		interface EnrichmentResult {
			type: PartOfSpeech;
			enriched: WordToken[];
		}

		const results: EnrichmentResult[] = [];

		for (const {type, tokens, getSchema, getInstruction} of enrichmentQueue) {
			if (tokens.length === 0) {
				results.push({type, enriched: []});
				continue;
			}

			const simplifiedTokens = tokens.flatMap(
				token =>
					token.senses
						?.filter(sense => sense.partOfSpeech === type)
						.map(sense => ({
							...token,
							senses: [{...sense}],
						})) ?? [],
			);

			const enriched = await this.batchProcessor.process({
				items: simplifiedTokens,
				processingFn: async (batchTokens: WordToken[]): Promise<WordToken[]> => {
					const schema = getSchema();
					const instruction = getInstruction();
					return this.enricher.enrich({
						input: batchTokens,
						schema,
						instruction,
					}) as Promise<WordToken[]>;
				},
				batchSize: this.batchOptions.batchSize ?? resolveBatchSizes().grammar,
				options: PROVIDER_BATCH_CONFIGS[ACTIVE_PROVIDER.type],
				onProgress: progress => {
					this.batchOptions.onProgress?.({...progress});
					this.logger.info(`${type} enrichment progress`, {
						processed: progress.processedItems,
						total: progress.totalItems,
						currentBatch: progress.currentBatch,
						failedBatches: progress.failedBatches,
					});
				},
			});

			const processedTokens = tokens.map(originalToken => ({
				...originalToken,
				// Don't update lastUpdated for existing tokens
				lastUpdated: originalToken.lastUpdated || Date.now(),
				senses: originalToken.senses?.map(sense => {
					const enrichedSense = enriched.find(
						e =>
							e.tokenId === originalToken.tokenId &&
							e.senses?.[0]?.senseId === sense.senseId,
					);

					return enrichedSense?.senses?.[0]
						? {
								...sense,
								// Don't update lastUpdated for existing senses
								lastUpdated: sense.lastUpdated || Date.now(),
								grammaticalInfo: enrichedSense.senses[0].grammaticalInfo,
						  }
						: sense;
				}),
			}));
			results.push({type, enriched: processedTokens});
		}

		context.tokens.enriched = mergeGrammarResults(enrichedTokens, results);

		this.logger.info('Grammatical enrichment completed', {
			totalProcessedTokens: context.tokens.enriched.length,
			byPartOfSpeech: {
				verbs: this.filterSensesByType(
					context.tokens.enriched,
					PartOfSpeech.Verb,
				).length,
				nouns: this.filterSensesByType(
					context.tokens.enriched,
					PartOfSpeech.Noun,
				).length,
				adjectives: this.filterSensesByType(
					context.tokens.enriched,
					PartOfSpeech.Adjective,
				).length,
				adverbs: this.filterSensesByType(
					context.tokens.enriched,
					PartOfSpeech.Adverb,
				).length,
				articles: this.filterSensesByType(
					context.tokens.enriched,
					PartOfSpeech.Article,
				).length,
				conjunctions: this.filterSensesByType(
					context.tokens.enriched,
					PartOfSpeech.Conjunction,
				).length,
				determiners: this.filterSensesByType(
					context.tokens.enriched,
					PartOfSpeech.Determiner,
				).length,
				interjections: this.filterSensesByType(
					context.tokens.enriched,
					PartOfSpeech.Interjection,
				).length,
				numerals: this.filterSensesByType(
					context.tokens.enriched,
					PartOfSpeech.Numeral,
				).length,
				prepositions: this.filterSensesByType(
					context.tokens.enriched,
					PartOfSpeech.Preposition,
				).length,
				pronouns: this.filterSensesByType(
					context.tokens.enriched,
					PartOfSpeech.Pronoun,
				).length,
			},
		});

		this.logger.end('process');
		return context;
	}
	private filterSensesByType(
		tokens: Token[],
		partOfSpeech: PartOfSpeech,
	): WordToken[] {
		return tokens.filter((token): token is WordToken => {
			if (token.tokenType !== TokenType.Word) return false;
			if (!token.senses) return false;
			return token.senses.some(
				sense => 'partOfSpeech' in sense && sense.partOfSpeech === partOfSpeech,
			);
		});
	}
}
