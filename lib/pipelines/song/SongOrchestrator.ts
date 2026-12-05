import type { ClarificationReport } from '../../contracts/clarification/report';
import { reconcileClarification } from './clarification';
import { z } from 'zod';
import { type ActivityResponse } from '../../contracts/activity/response';
import { toActivityResponse } from '../../contracts/activity/to-activity-response';
import { cataloguePreparationRequestSchema } from '../../contracts/preparation/catalogue-preparation-request';
import { lessonPreparationRequestSchema } from '../../contracts/preparation/lesson-preparation-request';
import { validateCataloguePreparation } from '../../contracts/preparation/validate-catalogue-preparation';
import { validatePreparedLesson } from '../../contracts/preparation/validate-prepared-lesson';
import { version } from '../../contracts/shared/version';
import { GRAMMAR_TOPIC_CODES } from '../../contracts/topics/grammar-topic-codes';
import { DictionaryIndex } from './DictionaryIndex';
import { memoryKey, MemoryWorkCache } from './MemoryWorkCache';
import { enrichDictionary, type DictionaryEnricher } from './dictionary-evidence';
import { enrichVocabulary, type VocabularyEnricher } from './vocabulary-evidence';
import { checkCancellation, parse, SongProcessingError } from './errors';
import { aggregateGrammar, validateTopicEvaluations } from './grammar';
import { analyzeMorphology, type MorphologyAnalyzer } from './morphology';
import { excerptPolicySchema, selectExcerpt, type ExcerptPolicy } from './selection';
import { prepareSource, sourceInputSchema, type PreparedSource } from './source';
import { mergeLessonAnalysis, planAnalysis, type AnalysisWork } from './work';

type CatalogueRequest = z.infer<typeof cataloguePreparationRequestSchema>;
type LessonRequest = z.infer<typeof lessonPreparationRequestSchema>;
export interface CataloguePlan {
	request: CatalogueRequest;
	source: PreparedSource;
	work: AnalysisWork;
	// Contextual recognition only. No translations/insights requested for full-song catalogue work.
	operation: 'CATALOGUE_ANALYSIS';
}
export interface LessonPlan {
	state: 'NEEDS_LESSON_ANALYSIS';
	request: LessonRequest;
	work: AnalysisWork;
	policy: ExcerptPolicy;
	matchedTopicCodes: string[];
}
export interface CachedLesson {
	activity: ActivityResponse;
	matchedTopicCodes: string[];
}

/** Non-AI coordinator. Snapshots and optional analyzer dependencies are explicit. */
export class SongOrchestrator {
	private readonly sourceCache = new MemoryWorkCache<PreparedSource>();
	private readonly lessonCache = new MemoryWorkCache<CachedLesson>();
	private plans = new WeakMap<
		LessonPlan,
		{ snapshot: LessonPlan; key: string; generation: number }
	>();
	private cataloguePlans = new WeakMap<
		CataloguePlan,
		{ snapshot: CataloguePlan; generation: number }
	>();
	private clarificationReports = new WeakMap<PreparedSource, ClarificationReport>();
	private generation = 0;
	private readonly analysisVersion: string;
	constructor(
		private readonly dictionary: DictionaryIndex,
		analysisVersion: string,
	) {
		this.analysisVersion = parse(version, analysisVersion);
	}
	clear(): void {
		this.generation++;
		this.clarificationReports = new WeakMap();
		this.sourceCache.clear();
		this.lessonCache.clear();
		this.plans = new WeakMap();
		this.cataloguePlans = new WeakMap();
	}
	async prepareSource(
		input: unknown,
		options: { fresh?: boolean; signal?: AbortSignal } = {},
	): Promise<PreparedSource> {
		const source = parse(sourceInputSchema, input, 'INVALID_SOURCE');
		return this.sourceCache.run(
			memoryKey(source),
			async (signal) => {
				checkCancellation(signal);
				return prepareSource(source);
			},
			options,
		);
	}
	async prepareLexicon(
		input: unknown,
		analyzer: MorphologyAnalyzer,
		options: {
			fresh?: boolean;
			signal?: AbortSignal;
			dictionary?: DictionaryEnricher;
			vocabulary?: VocabularyEnricher;
			skipForms?: ReadonlySet<string>;
		} = {},
	) {
		const generation = this.generation;
		const prepared = await this.prepareSource(input, options);
		const source = options.skipForms?.size
			? {
					...prepared,
					occurrences: prepared.occurrences.filter(
						(o) => !options.skipForms!.has(o.surface.normalize('NFC').toLocaleLowerCase('es')),
					),
				}
			: prepared;
		const morphology = await analyzeMorphology(source, analyzer, options.signal);
		if (generation !== this.generation) throw new SongProcessingError('CANCELLED');
		const dictionaryEvidence = options.dictionary
			? await enrichDictionary(source, morphology.report, options.dictionary, options.signal)
			: null;
		if (generation !== this.generation) throw new SongProcessingError('CANCELLED');
		const vocabularyEvidence = options.vocabulary
			? await enrichVocabulary(
					morphology.report,
					dictionaryEvidence,
					options.vocabulary,
					options.signal,
				)
			: null;
		if (generation !== this.generation) throw new SongProcessingError('CANCELLED');
		const clarification = reconcileClarification(
			source,
			this.dictionary,
			morphology.report,
			dictionaryEvidence,
		);
		this.clarificationReports.set(source, clarification);
		return { source, ...morphology, dictionaryEvidence, vocabularyEvidence, clarification };
	}

	planCatalogue(
		requestInput: unknown,
		source: PreparedSource,
		signal?: AbortSignal,
	): CataloguePlan {
		checkCancellation(signal);
		const request = parse(cataloguePreparationRequestSchema, requestInput);
		const plan: CataloguePlan = {
			request,
			source: structuredClone(source),
			operation: 'CATALOGUE_ANALYSIS',
			work: planAnalysis(
				source,
				this.dictionary,
				request.requestId,
				request.songId,
				source.sentences.map((s) => s.sentenceId),
				this.clarificationReports.get(source),
			),
		};
		this.cataloguePlans.set(plan, { snapshot: structuredClone(plan), generation: this.generation });
		return plan;
	}
	completeCatalogue(
		plan: CataloguePlan,
		evaluations: unknown,
		metadata: { analyzedAt: string },
		signal?: AbortSignal,
	) {
		checkCancellation(signal);
		const saved = this.cataloguePlans.get(plan);
		if (!saved || saved.generation !== this.generation)
			throw new SongProcessingError('INVALID_INPUT');
		plan = saved.snapshot;
		const grammar = aggregateGrammar(plan.source, plan.request.songId, evaluations, {
			analyzerVersion: this.analysisVersion,
			analyzedAt: metadata.analyzedAt,
		});
		const result = validateCataloguePreparation(plan.request, {
			requestId: plan.request.requestId,
			state: 'PREPARED',
			grammar,
		});
		return {
			result,
			remainingTopicCodes: grammar.topics
				.filter((t) => t.state === 'PENDING' || t.state === 'FAILED')
				.map((t) => t.topicCode),
		};
	}
	planLesson(
		requestInput: unknown,
		source: PreparedSource,
		policyInput: unknown,
		evaluations: unknown = [],
		options: { fresh?: boolean; signal?: AbortSignal } = {},
	) {
		checkCancellation(options.signal);
		const request = parse(lessonPreparationRequestSchema, requestInput);
		const policy = parse(excerptPolicySchema, policyInput, 'INVALID_POLICY');
		const topics = validateTopicEvaluations(source, evaluations);
		const selection = selectExcerpt(source, request.focus, policy, topics);
		if (selection.state === 'NEEDS_TOPIC_ANALYSIS')
			return {
				state: selection.state,
				request,
				topicCodes: selection.topicCodes,
				work: planAnalysis(
					source,
					this.dictionary,
					request.requestId,
					request.songId,
					source.sentences.map((s) => s.sentenceId),
					this.clarificationReports.get(source),
				),
			};
		if (selection.state === 'NO_SUITABLE_EXCERPT')
			return validatePreparedLesson(request, {
				requestId: request.requestId,
				songId: request.songId,
				state: 'UNAVAILABLE',
				reason: 'NO_SUITABLE_EXCERPT',
			});
		const work = planAnalysis(
			source,
			this.dictionary,
			request.requestId,
			request.songId,
			selection.sentenceIds,
			this.clarificationReports.get(source),
		);
		const key = memoryKey({
			songId: request.songId,
			focus: request.focus,
			policy,
			analysisVersion: this.analysisVersion,
			dictionaryRevision: this.dictionary.revision,
			input: { ...work.input, requestId: undefined },
			matchedTopicCodes: selection.matchedTopicCodes,
		});
		const cached = !options.fresh && this.lessonCache.get(key);
		if (cached)
			return validatePreparedLesson(request, {
				requestId: request.requestId,
				state: 'READY',
				...cached,
			});
		const plan: LessonPlan = {
			state: 'NEEDS_LESSON_ANALYSIS',
			request,
			work,
			policy,
			matchedTopicCodes: selection.matchedTopicCodes,
		};
		this.plans.set(plan, { snapshot: structuredClone(plan), key, generation: this.generation });
		return plan;
	}
	async completeLesson(
		plan: LessonPlan,
		resultInput: unknown,
		options: { signal?: AbortSignal } = {},
	) {
		checkCancellation(options.signal);
		const saved = this.plans.get(plan);
		if (!saved || saved.generation !== this.generation)
			throw new SongProcessingError('INVALID_INPUT');
		const original = saved.snapshot;
		let activity: ActivityResponse;
		try {
			const result = mergeLessonAnalysis(original.work, resultInput);
			const resolutions = original.work.input.occurrences.map((o) => {
				const entryIds = original.work.displayOnlyOccurrenceIds.includes(o.occurrenceId)
					? []
					: this.dictionary.lookup(o.surface).entryIds;
				return {
					occurrenceId: o.occurrenceId,
					state: entryIds.length ? 'SUPPORTED' : 'UNRESOLVED',
					entryIds,
				};
			});
			activity = toActivityResponse(
				original.work.input,
				result,
				resolutions,
				original.work.dictionary,
			);
		} catch {
			throw new SongProcessingError('INVALID_ANALYSIS');
		}
		const completed = { activity, matchedTopicCodes: original.matchedTopicCodes };
		// Only validated completed lessons enter memory reuse. Never persist this payload.
		await this.lessonCache.run(saved.key, async () => completed, {
			fresh: true,
			signal: options.signal,
		});
		return validatePreparedLesson(original.request, {
			requestId: original.request.requestId,
			state: 'READY',
			...completed,
		});
	}
	get configuredTopicCodes(): readonly string[] {
		return [...GRAMMAR_TOPIC_CODES];
	}
}
