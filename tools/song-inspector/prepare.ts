import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { catalogueFilterSchema } from '../../lib/contracts/preparation/catalogue-filter';
import { GRAMMAR_TOPIC_CATALOGUE } from '../../lib/contracts/topics/grammar-topic-catalogue';
import { createMorphologyService } from '../../lib/linguistics/MorphologyService';
import {
	DictionaryIndex,
	SongOrchestrator,
	lrclibSourceInput,
	prepareSource,
	sourceInputSchema,
} from '../../lib/pipelines/song';
import type { DictionaryEnricher } from '../../lib/pipelines/song/dictionary-evidence';
import type { MorphologyAnalyzer } from '../../lib/pipelines/song/morphology';
import type { VocabularyEnricher } from '../../lib/pipelines/song/vocabulary-evidence';
export { EnglishVocabularyService } from '../../lib/linguistics/EnglishVocabularyService';
export { ElelexService } from '../../lib/linguistics/ElelexService';
export { createMorphologyService };
export { KaikkiDictionaryService } from '../../lib/linguistics/KaikkiDictionaryService';

const optionsSchema = z
	.object({
		annotations: sourceInputSchema.shape.displayOnlySpans.optional(),
		maxWords: z.number().int().min(1).max(1000).default(120),
		maxSentences: z.number().int().min(1).max(20).default(3),
		focus: catalogueFilterSchema.nullable().default(null),
	})
	.strict();

export async function inspectSong(
	record: unknown,
	options: unknown = {},
	morphology?: MorphologyAnalyzer,
	dictionaryProvider?: DictionaryEnricher,
	vocabularyProvider?: VocabularyEnricher,
) {
	const settings = optionsSchema.parse(options);
	const adapted = lrclibSourceInput(record);
	const initial = prepareSource(adapted.source);
	// These are the owner's reviewed cases for this record, not a language detector.
	const defaults: Array<{
		start: number;
		end: number;
		reason: 'FOREIGN_LANGUAGE' | 'VOCALIZATION';
	}> = [];
	if (adapted.recordId === 25101990) {
		const countIn = initial.text.indexOf('One, two, three, four');
		const vocal = initial.text.indexOf('(wuh)');
		// Reviewed English passages for this record, applied to occurrences, not a global word list.
		const englishPassages = [...initial.text.matchAll(/I like to live in América/gu)].map((m) => ({
			start: m.index!,
			end: m.index! + m[0].length,
		}));

		for (const word of initial.occurrences) {
			if (
				(countIn >= 0 && word.sourceStart >= countIn && word.sourceEnd <= countIn + 21) ||
				englishPassages.some((span) => word.sourceStart >= span.start && word.sourceEnd <= span.end)
			) {
				defaults.push({ start: word.sourceStart, end: word.sourceEnd, reason: 'FOREIGN_LANGUAGE' });
			} else if (vocal >= 0 && word.sourceStart > vocal && word.sourceEnd < vocal + 5) {
				defaults.push({ start: word.sourceStart, end: word.sourceEnd, reason: 'VOCALIZATION' });
			}
		}
	}
	const annotations = settings.annotations ?? defaults;
	const dictionary = new DictionaryIndex([], 'inspector-empty-dictionary-v1');
	const orchestrator = new SongOrchestrator(dictionary, 'inspector-pre-ai-v1');
	try {
		const input = { ...adapted.source, displayOnlySpans: annotations };
		const lexical = morphology
			? await orchestrator.prepareLexicon(input, morphology, {
					dictionary: dictionaryProvider,
					vocabulary: vocabularyProvider,
				})
			: null;
		const source = lexical?.source ?? (await orchestrator.prepareSource(input));
		const morphologyReport = lexical?.report ?? null;
		const songId = '00000000-0000-4000-8000-000000000001';
		const catalogue = orchestrator.planCatalogue({ requestId: randomUUID(), songId }, source);
		const completion = orchestrator.completeCatalogue(catalogue, [], {
			analyzedAt: new Date().toISOString(),
		});
		const lesson = orchestrator.planLesson(
			{ requestId: randomUUID(), songId, focus: settings.focus },
			source,
			{
				version: 'inspector-policy-v1',
				maxWords: settings.maxWords,
				maxSentences: settings.maxSentences,
			},
		);
		return {
			clarification: lexical?.clarification ?? null,
			vocabularyEvidence: lexical?.vocabularyEvidence ?? null,
			dictionaryEvidence: lexical?.dictionaryEvidence ?? null,
			morphology: morphologyReport,
			morphologyCandidates: lexical?.lexicalCandidates ?? null,
			record,
			recordId: adapted.recordId,
			format: adapted.format,
			annotations,
			settings,
			source,
			catalogue,
			completion,
			lesson,
			dictionaryEntries: [],
			dictionaryNote:
				'Empty replacement-schema snapshot. Historical JSON has not been migrated or used.',
			topicDefinitions: GRAMMAR_TOPIC_CATALOGUE,
			lookups: source.occurrences.map((o) => ({
				occurrenceId: o.occurrenceId,
				...dictionary.lookupOccurrence(o),
			})),
			aiCalls: 0,
			persisted: false,
		};
	} finally {
		orchestrator.clear();
	}
}
