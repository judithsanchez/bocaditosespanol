import {BatchStepOptions, resolveBatchSizes, validateBatchSize} from '../ContentBatching';
import {validateInsightsResponse} from '../ContentStageValidation';
import type {PipelineStep} from '../../types/legacyProcessing';
import {Logger} from '../../utils/index';
import {GenericAIEnricher} from '../../utils/GenericAIEnricher';
import {ContentProcessingContext} from '../../types/legacyProcessing';
import {ISentence, ILearningInsight} from '@/lib/types/sentence';
import {BatchProcessor} from '../../utils/BatchProcessor';
import {AIProviderFactory} from '../../factories/index';
import {
	ACTIVE_PROVIDER,
	AIStepType,
	PROVIDER_BATCH_CONFIGS,
} from '../../config/AIConfig';
import {SentencesSchemaFactory} from '../../factories/SentencesSchemaFactory';
import {SentencesInstructionsFactory} from '../../factories/SentencesInstructionsFactory';

// Provider payloads omit local processing state; original sentences retain it.
type InsightSentence = Pick<ISentence, 'sentenceId'> &
	Partial<Pick<ISentence, 'content' | 'translations' | 'tokenIds' | 'learningInsights'>>;

export class SentenceLearningInsightsEnricherStep
	implements PipelineStep<ContentProcessingContext>
{
	private readonly logger = new Logger('SentenceLearningInsightsEnricherStep');
	private readonly enricher: GenericAIEnricher;
	private readonly batchProcessor: BatchProcessor<InsightSentence>;
	private readonly batchConfig = PROVIDER_BATCH_CONFIGS[ACTIVE_PROVIDER.type];

	constructor(private readonly batchOptions: BatchStepOptions = {}) {
		validateBatchSize(batchOptions.batchSize ?? resolveBatchSizes().insights);
		const provider = AIProviderFactory.getInstance().getProvider(
			AIStepType.LEARNING_INSIGHTS_ENRICHER,
		);
		this.enricher = new GenericAIEnricher(provider);
		this.batchProcessor = new BatchProcessor(this.batchConfig);
	}

	async process(
		context: ContentProcessingContext,
	): Promise<ContentProcessingContext> {
		this.logger.start('process');

		if (!context.contentType) {
			throw new Error(
				'ContentType is missing in the processing context. SentenceLearningInsightsEnricherStep cannot proceed.',
			);
		}

		const simplifiedSentences: InsightSentence[] = context.sentences.enriched.map(
			sentence => ({
				sentenceId: sentence.sentenceId,
				content: sentence.content,
				translations: sentence.translations,
				tokenIds: sentence.tokenIds,
			}),
		);

		const schema = SentencesSchemaFactory.createSchema(context.contentType);
		const instruction = SentencesInstructionsFactory.createInstruction(
			context.contentType,
		);

		const enrichedSentences = await this.batchProcessor.process({
			items: simplifiedSentences,
			processingFn: async (sentences: InsightSentence[]): Promise<InsightSentence[]> => {
				const result = await this.enricher.enrich({
					input: sentences,
					schema,
					instruction,
				});
				return result as InsightSentence[];
			},
			batchSize: this.batchOptions.batchSize ?? resolveBatchSizes().insights,
			options: this.batchConfig,
			onProgress: progress => {
				this.batchOptions.onProgress?.({...progress});
				this.logger.info('Learning insights enrichment progress', {
					processed: progress.processedItems,
					total: progress.totalItems,
					currentBatch: progress.currentBatch,
					failedBatches: progress.failedBatches,
					estimatedTimeRemaining: progress.estimatedTimeRemaining,
				});
			},
		});
		validateInsightsResponse(context.sentences.enriched, enrichedSentences);
		const insightsById = new Map(enrichedSentences.map(sentence => [sentence.sentenceId, sentence]));

		context.sentences.enriched = context.sentences.enriched.map(sentence => {
			const enrichedSentence = insightsById.get(sentence.sentenceId);
			return {
				...sentence,
				learningInsights: {
					insight: enrichedSentence?.learningInsights?.insight,
					difficulty: enrichedSentence?.learningInsights?.difficulty,
				} as ILearningInsight,
			};
		});

		this.logger.info('Learning insights enrichment completed', {
			processedSentences: context.sentences.enriched.length,
		});

		this.logger.end('process');
		return context;
	}
}
