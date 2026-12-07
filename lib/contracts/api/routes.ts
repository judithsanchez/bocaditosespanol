import {
	decompositionLookupQuerySchema,
	decompositionLookupSchema,
} from '../dictionary/decomposition';
import { lrclibSearchQuerySchema, lrclibSearchResponseSchema } from './lrclib-search';
import { z } from 'zod';
import { route } from './route';
import { pageQuerySchema, idParamsSchema, emptyQuerySchema } from './pagination';
import {
	songListQuerySchema,
	songPageSchema,
	adminSongPageSchema,
	adminSongSchema,
	songDetailSchema,
	vocabularyPageSchema,
	adminVocabularyPageSchema,
	artistPageSchema,
} from './song';
import {
	dictionaryQuerySchema,
	dictionaryLookupQuerySchema,
	analysisQuerySchema,
	reviewQuerySchema,
} from './dictionary-query';
import { entryPageSchema, entryDetailSchema } from './entry';
import {
	sensePageSchema,
	analysisPageSchema,
	variantPageSchema,
	formationPageSchema,
	relationPageSchema,
	regionPageSchema,
	evidencePageSchema,
} from './lexical-details';
import { dashboardSchema, proposalPageSchema, senseReviewPageSchema } from './admin-review';
import {
	sourcePageSchema,
	translationPageSchema,
	savedTranslationSchema,
} from './admin-translations';
import { adminLyricRevisionSchema } from '../translation/admin-source';
import { adminActivityQuerySchema, adminActivitySchema } from './admin-activity';
import { grammarSummarySchema } from '../song/grammar-summary';
import { grammarAggregateSchema } from '../song/grammar-aggregate';
import { topicCatalogueSchema } from './topics';
import { healthSchema } from './health';
const empty = emptyQuerySchema;
function dictionaryRoutes(prefix: string) {
	return {
		decompositions: route(
			`${prefix}/dictionary/decompositions`,
			'Ordered reusable dictionary component groups',
			empty,
			decompositionLookupQuerySchema,
			decompositionLookupSchema,
		),
		lookup: route(
			`${prefix}/dictionary/lookup`,
			'Exact written form lookup; accepted aliases and alternative lemmas',
			empty,
			dictionaryLookupQuerySchema,
			entryPageSchema,
		),
		entry: route(
			`${prefix}/dictionary/entries/{id}`,
			'Entry identity, coverage, counts and enrichment status',
			idParamsSchema,
			empty,
			entryDetailSchema,
		),
		senses: route(
			`${prefix}/dictionary/entries/{id}/senses`,
			'Meanings, lexical properties, usage, comparisons and evidence',
			idParamsSchema,
			pageQuerySchema,
			sensePageSchema,
		),
		analyses: route(
			`${prefix}/dictionary/entries/{id}/analyses`,
			'Mapped grammar and written forms; optional exact form filter',
			idParamsSchema,
			analysisQuerySchema,
			analysisPageSchema,
		),
		variants: route(
			`${prefix}/dictionary/entries/{id}/variants`,
			'Mapped spelling variants with precise targets',
			idParamsSchema,
			pageQuerySchema,
			variantPageSchema,
		),
		formations: route(
			`${prefix}/dictionary/entries/{id}/formations`,
			'Mapped formations and associated meanings',
			idParamsSchema,
			pageQuerySchema,
			formationPageSchema,
		),
		relations: route(
			`${prefix}/dictionary/entries/{id}/relations`,
			'Incoming and outgoing lexical relations',
			idParamsSchema,
			pageQuerySchema,
			relationPageSchema,
		),
		evidence: route(
			`${prefix}/dictionary/entries/{id}/evidence`,
			'Independent lexical provenance, without prompts or lyrics',
			idParamsSchema,
			pageQuerySchema,
			evidencePageSchema,
		),
		regions: route(
			`${prefix}/regions`,
			'Region identifiers used by usage and grammar',
			empty,
			pageQuerySchema,
			regionPageSchema,
		),
	};
}
export const learnerRoutes = {
	...dictionaryRoutes('/api/v1'),
	artists: route(
		'/api/v1/artists',
		'Artists associated with catalogue-ready songs',
		empty,
		pageQuerySchema,
		artistPageSchema,
	),
	topics: route(
		'/api/v1/grammar-topics',
		'Grammar topic labels and counting rules',
		empty,
		empty,
		topicCatalogueSchema,
	),
	health: route(
		'/api/v1/health',
		'Readiness of the database read service',
		empty,
		empty,
		healthSchema,
	),
	songs: route(
		'/api/v1/songs',
		'Catalogue-ready song metadata; no saved admin content',
		empty,
		songListQuerySchema,
		songPageSchema,
	),
	song: route(
		'/api/v1/songs/{id}',
		'Song metadata and supported grammar summary',
		idParamsSchema,
		empty,
		songDetailSchema,
	),
	vocabulary: route(
		'/api/v1/songs/{id}/vocabulary',
		'Selected accepted vocabulary links; not all song tokens',
		idParamsSchema,
		pageQuerySchema,
		vocabularyPageSchema,
	),
	grammar: route(
		'/api/v1/songs/{id}/grammar',
		'Ready grammar topics only; null if no profile available',
		idParamsSchema,
		empty,
		grammarSummarySchema.nullable(),
	),
	entries: route(
		'/api/v1/dictionary/entries',
		'Accepted entries; lemma substring and POS filters',
		empty,
		dictionaryQuerySchema,
		entryPageSchema,
	),
};
export const adminRoutes = {
	lrclibSearch: route(
		'/api/v1/admin/lrclib/search',
		'Lightweight LRCLIB track search; metadata only, never starts processing',
		empty,
		lrclibSearchQuerySchema,
		lrclibSearchResponseSchema,
	),
	...dictionaryRoutes('/api/v1/admin'),
	artists: route(
		'/api/v1/admin/artists',
		'Saved artist identities',
		empty,
		pageQuerySchema,
		artistPageSchema,
	),
	senseReview: route(
		'/api/v1/admin/sense-review',
		'Sense review queue with lemma and English meanings; defaults to candidates',
		empty,
		reviewQuerySchema,
		senseReviewPageSchema,
	),
	topics: route(
		'/api/v1/admin/grammar-topics',
		'Grammar topic labels and counting rules',
		empty,
		empty,
		topicCatalogueSchema,
	),
	health: route(
		'/api/v1/admin/health',
		'Readiness of the local admin database service',
		empty,
		empty,
		healthSchema,
	),
	dashboard: route(
		'/api/v1/admin/dashboard',
		'Snapshot counts of persisted records',
		empty,
		empty,
		dashboardSchema,
	),
	songs: route(
		'/api/v1/admin/songs',
		'All saved songs including incomplete drafts',
		empty,
		songListQuerySchema,
		adminSongPageSchema,
	),
	song: route(
		'/api/v1/admin/songs/{id}',
		'Admin song metadata and missing catalogue prerequisites',
		idParamsSchema,
		empty,
		adminSongSchema,
	),
	vocabulary: route(
		'/api/v1/admin/songs/{id}/vocabulary',
		'All saved vocabulary links and owner selections; not an occurrence index',
		idParamsSchema,
		pageQuerySchema,
		adminVocabularyPageSchema,
	),
	grammar: route(
		'/api/v1/admin/songs/{id}/grammar',
		'Full validated grammar aggregate, including unresolved topics',
		idParamsSchema,
		empty,
		grammarAggregateSchema.nullable(),
	),
	entries: route(
		'/api/v1/admin/dictionary/entries',
		'All dictionary entries with optional review-state filter',
		empty,
		reviewQuerySchema,
		entryPageSchema,
	),
	proposals: route(
		'/api/v1/admin/recovery-proposals',
		'Recovered spelling hypotheses; never silently accepted',
		empty,
		reviewQuerySchema,
		proposalPageSchema,
	),
	sources: route(
		'/api/v1/admin/songs/{id}/sources',
		'Immutable lyric revision summaries',
		idParamsSchema,
		pageQuerySchema,
		sourcePageSchema,
	),
	source: route(
		'/api/v1/admin/sources/{id}',
		'Explicit full admin lyric revision; never a learner response',
		idParamsSchema,
		empty,
		adminLyricRevisionSchema,
	),
	translations: route(
		'/api/v1/admin/songs/{id}/translations',
		'Translation run history summaries; no AI invocation',
		idParamsSchema,
		pageQuerySchema,
		translationPageSchema,
	),
	translation: route(
		'/api/v1/admin/translations/{id}',
		'Validated saved translation run and its exact source revision',
		idParamsSchema,
		empty,
		savedTranslationSchema,
	),
	activity: route(
		'/api/v1/admin/songs/{id}/activity',
		'Paged source sentences with saved translations, explanations, flags and dictionary links',
		idParamsSchema,
		adminActivityQuerySchema,
		adminActivitySchema,
	),
};
