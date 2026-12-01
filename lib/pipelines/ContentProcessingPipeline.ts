import {Pipeline, type PipelineStep} from './Pipeline';
import {WriteDatabaseService} from '../services/WriteDatabaseService';
import {ReadDatabaseService} from '../services/ReadDatabaseService';
import {VocabularyIndex} from '../services/VocabularyIndex';
import {
	SentenceFormatterStep, SentenceAIEnricherSteps, TokenIdentificationStep,
	GrammaticalEnricherStep, SensesEnrichmentStep, CognateAnalysisStep, SlangDetectionStep,
} from './steps/index';
import {SentenceLearningInsightsEnricherStep} from './steps/SentenceLearningInsightsEnricherStep';
import {
	type AddContentRequest, ContentType, newContentRequestSchema,
	type ProcessedContent, type ContentMetadata,
} from '../types/content';
import type {ISentence} from '../types/sentence';
import {TokenType, type Token, type WordToken, type PunctuationToken, type EmojiToken} from '../types/token';
import {ProcessingStage} from '../types/processing';
import {ACTIVE_PROVIDER, PROVIDER_BATCH_CONFIGS, StepConfigs} from '../config/AIConfig';
import {CONTENT_STAGES, resolveBatchSizes, type ContentStage, type ContentBatchSizes, type BatchStepOptions} from './ContentBatching';
import {PipelineSession, sessionKey, type StageMetric} from './PipelineSession';
import {canReuseStage} from './ContentStageValidation';
import {assembleContent} from './ContentAssembly';
import type {BatchProgress} from '../utils/BatchProcessor';

export interface ContentProcessingContext {
	input: AddContentRequest;
	sentences: {formatted: ISentence[]; deduplicated: ISentence[]; enriched: ISentence[]};
	tokens: {
		words: WordToken[]; punctuationSigns: PunctuationToken[]; emojis: EmojiToken[];
		deduplicated: Token[]; enriched: Token[];
	};
	content?: ProcessedContent & {metadata: ContentMetadata};
	contentType?: ContentType;
}

export type ContentSteps = Record<ContentStage, PipelineStep<ContentProcessingContext>>;
export interface ContentProcessingOptions {
	batchSizes?: Partial<ContentBatchSizes>;
	session?: PipelineSession<ContentProcessingContext>;
	/** Complete stage injection supports stored-data replay without constructing AI providers. */
	steps?: ContentSteps;
	readService?: Pick<ReadDatabaseService, 'getTokenIds'>;
	writeService?: Pick<WriteDatabaseService, 'saveTokens'>;
	/** The orchestrator never persists sentence/content payloads. */
	persistence?: 'memory' | 'vocabulary';
}

export interface ContentProcessingMetrics {
	stages: StageMetric[];
	batches: Array<BatchProgress & {stage: ContentStage}>;
}

const stepIds = new WeakMap<object, number>();
let nextStepId = 0;
function identity(step: object): number {
	if (!stepIds.has(step)) stepIds.set(step, ++nextStepId);
	return stepIds.get(step)!;
}

export function createContentContext(input: AddContentRequest): ContentProcessingContext {
	return {
		input: structuredClone(input), contentType: input.contentType,
		sentences: {formatted: [], deduplicated: [], enriched: []},
		tokens: {words: [], punctuationSigns: [], emojis: [], deduplicated: [], enriched: []},
	};
}

export class ContentProcessingPipeline extends Pipeline<ContentProcessingContext> {
	private readonly settings: ContentProcessingOptions;
	private readonly session: PipelineSession<ContentProcessingContext>;
	private readonly batchSizes: ContentBatchSizes;
	private readonly readDB: Pick<ReadDatabaseService, 'getTokenIds'>;
	private readonly stageNames = new WeakMap<PipelineStep<ContentProcessingContext>, ContentStage>();
	private vocabulary: VocabularyIndex | undefined;
	private metrics: ContentProcessingMetrics = {stages: [], batches: []};
	private work: Promise<unknown> = Promise.resolve();

	constructor(input: AddContentRequest, settings: ContentProcessingOptions = {}) {
		super({name: 'ContentProcessing', stopOnError: true}, createContentContext(input));
		this.settings = {...settings, steps: settings.steps ? {...settings.steps} : undefined};
		this.batchSizes = resolveBatchSizes(settings.batchSizes);
		this.session = settings.session ?? new PipelineSession();
		this.readDB = settings.readService ?? new ReadDatabaseService();
		if (settings.steps && CONTENT_STAGES.some(stage => !settings.steps![stage]?.process)) {
			throw new Error('Stored/custom processing requires every stage; live fallback is not allowed');
		}
		const batchOptions = (stage: keyof ContentBatchSizes): BatchStepOptions => ({
			batchSize: this.batchSizes[stage],
			onProgress: progress => this.metrics.batches.push({...progress, stage}),
		});
		const factories: Record<ContentStage, () => PipelineStep<ContentProcessingContext>> = {
			format: () => new SentenceFormatterStep(),
			identify: () => new TokenIdentificationStep({filterExistingTokens: async tokens => {
				const vocabulary = this.vocabulary ?? new VocabularyIndex(await this.readDB.getTokenIds());
				return vocabulary.filterExistingTokens(tokens);
			}}),
			translate: () => new SentenceAIEnricherSteps(batchOptions('translate')),
			insights: () => new SentenceLearningInsightsEnricherStep(batchOptions('insights')),
			senses: () => new SensesEnrichmentStep(batchOptions('senses')),
			cognates: () => new CognateAnalysisStep(batchOptions('cognates')),
			slang: () => new SlangDetectionStep(batchOptions('slang')),
			grammar: () => new GrammaticalEnricherStep(batchOptions('grammar')),
		};
		for (const stage of CONTENT_STAGES) {
			let delegate: PipelineStep<ContentProcessingContext> | undefined;
			const step: PipelineStep<ContentProcessingContext> = {
				process: context => {
					delegate ??= this.settings.steps ? this.settings.steps[stage] : factories[stage]();
					return delegate.process(context);
				},
			};
			this.stageNames.set(step, stage);
			this.addStep(step);
		}
	}

	getMetrics(): ContentProcessingMetrics { return structuredClone(this.metrics); }
	clearSession(): void { this.session.clear(); }

	processText(options: {fresh?: boolean} = {}): Promise<ContentProcessingContext> {
		// Serialize the whole lifecycle, including lookups, metrics and optional vocabulary writes.
		const work = this.work.then(() => this.runContent(options));
		this.work = work.then(() => undefined, () => undefined);
		return work;
	}

	private async runContent(options: {fresh?: boolean}): Promise<ContentProcessingContext> {
		this.metrics = {stages: [], batches: []};
		const validation = newContentRequestSchema.safeParse(this.initialInput.input);
		if (!validation.success) throw new Error('Invalid content data');
		const context = createContentContext(validation.data);
		// Refresh membership once per run. It also invalidates checkpoints if vocabulary changed.
		const ids = await this.readDB.getTokenIds();
		this.vocabulary = new VocabularyIndex(ids);
		const key = sessionKey({
			input: context.input, vocabulary: [...ids].sort(), batchSizes: this.batchSizes,
			provider: ACTIVE_PROVIDER, models: StepConfigs, batching: PROVIDER_BATCH_CONFIGS,
			stages: this.steps.map(step => {
				const name = this.stageNames.get(step);
				return name ? [name, this.settings.steps ? identity(this.settings.steps[name]) : 'live-v1']
					: ['custom', identity(step)];
			}),
		});
		const result = await this.session.run(key, context, this.steps.map((step, index) => {
			const stage = this.stageNames.get(step);
			return {
				name: stage ?? `custom-${index}`, process: (value: ContentProcessingContext) => step.process(value),
				canReuse: (before: ContentProcessingContext, after: ContentProcessingContext) =>
					!!stage && canReuseStage(stage, before, after),
			};
		}), {fresh: options.fresh, onStage: metric => this.metrics.stages.push(metric)});
		const processed = result.value;
		// Non-word tokens do not need AI enrichment, but still belong in the returned result.
		const enrichedIds = new Set(processed.tokens.enriched.map(token => token.tokenId));
		for (const token of [...processed.tokens.punctuationSigns, ...processed.tokens.emojis]) {
			if (!enrichedIds.has(token.tokenId)) processed.tokens.enriched.push(token);
		}
		this.finalizeValidatedSentences(processed);
		processed.content = assembleContent(processed);
		if (this.settings.persistence === 'vocabulary') await this.persistVocabulary(processed);
		this.logger.info('Processing completed', {
			stages: this.metrics.stages, observedBatches: this.metrics.batches.length,
			sentenceCount: processed.sentences.enriched.length, tokenCount: processed.tokens.enriched.length,
		});
		return processed;
	}

	private finalizeValidatedSentences(context: ContentProcessingContext): void {
		const completed = (stage: string) => this.metrics.stages.some(metric => metric.stage === stage &&
			(metric.status === 'executed' || metric.status === 'reused'));
		if (!completed('translate') || !completed('insights')) return;
		const originals = new Map(context.sentences.deduplicated.map(s => [s.sentenceId, s]));
		for (const sentence of context.sentences.enriched) {
			if (sentence.processingState?.error) continue;
			sentence.processingState = {
				...originals.get(sentence.sentenceId)?.processingState, ...sentence.processingState,
				stage: ProcessingStage.FINALIZED,
				startedAt: sentence.processingState?.startedAt ?? originals.get(sentence.sentenceId)?.processingState.startedAt ?? Date.now(),
				completedAt: Date.now(),
			};
		}
	}

	private async persistVocabulary(context: ContentProcessingContext): Promise<void> {
		// Never publish word results from stages that cannot yet certify successful enrichment.
		const wordStages = ['senses', 'cognates', 'slang', 'grammar'];
		const wordsComplete = wordStages.every(stage => this.metrics.stages.some(metric =>
			metric.stage === stage && (metric.status === 'executed' || metric.status === 'reused')));
		const tokens = context.tokens.enriched.filter(token => !token.processingState?.error &&
			(token.tokenType !== TokenType.Word || wordsComplete));
		if (!tokens.length) return;
		// saveTokens already refreshes storage and refuses to overwrite existing IDs.
		const writeDB = this.settings.writeService ?? new WriteDatabaseService();
		await writeDB.saveTokens(tokens);
	}
}
