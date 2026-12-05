import { vocabularyReportSchema, type VocabularyReport } from '../../contracts/vocabulary/report';
import type { VocabularyTarget } from '../../contracts/vocabulary/target';
import type { MorphologyReport } from '../../contracts/morphology/report';
import type { DictionaryEvidence } from '../../contracts/providers/kaikki/report';
import { lexicalKey } from '../../contracts/shared/lexical-key';
import { checkCancellation, SongProcessingError } from './errors';

export interface VocabularyEnricher {
	analyze(targets: VocabularyTarget[], dictionary?: DictionaryEvidence | null): Promise<unknown>;
}
const key = (t: VocabularyTarget) => JSON.stringify([t.lemma, t.partOfSpeech]);
export function vocabularyTargets(
	morphology: MorphologyReport,
	dictionary: DictionaryEvidence | null,
): VocabularyTarget[] {
	const targets: VocabularyTarget[] = morphology.paradigms.map((p) => ({
		lemma: lexicalKey(p.lemma),
		partOfSpeech: p.partOfSpeech,
	}));
	for (const lookup of dictionary?.lookups ?? []) {
		for (const entry of lookup.entries) {
			// A form-of record does not establish that the written form is an independent lemma.
			if (entry.partOfSpeech && entry.senses.some((s) => s.kind === 'LEXICAL_GLOSS'))
				targets.push({ lemma: lexicalKey(entry.word), partOfSpeech: entry.partOfSpeech });
		}
	}
	return [...new Map(targets.map((t) => [key(t), t])).values()].sort((a, b) =>
		key(a).localeCompare(key(b)),
	);
}
export async function enrichVocabulary(
	morphology: MorphologyReport,
	dictionary: DictionaryEvidence | null,
	provider: VocabularyEnricher,
	signal?: AbortSignal,
): Promise<VocabularyReport> {
	checkCancellation(signal);
	const targets = vocabularyTargets(morphology, dictionary);
	try {
		const report = vocabularyReportSchema.parse(
			await provider.analyze(
				structuredClone(targets),
				dictionary ? structuredClone(dictionary) : null,
			),
		);
		checkCancellation(signal);
		const returned = new Set(report.entries.map(key));
		if (returned.size !== targets.length || targets.some((t) => !returned.has(key(t))))
			throw new Error('COVERAGE');
		return report;
	} catch {
		checkCancellation(signal);
		throw new SongProcessingError('INVALID_ANALYSIS');
	}
}
