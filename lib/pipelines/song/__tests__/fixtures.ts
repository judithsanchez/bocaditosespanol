// Invented short text and lexical records only; never fetched lyrics or saved excerpts.
import { randomUUID } from 'node:crypto';
import { type ActivityAnalysisInput } from '../../../contracts/activity/analysis-input';
import { type ActivityAnalysisResult } from '../../../contracts/activity/analysis-result';
import { dictionaryWriteSchema, type DictionaryWrite } from '../../../contracts/dictionary/write';
import { enrichmentStageSchema } from '../../../contracts/shared/enrichment-stage';
import { prepareSource, type SourceInput } from '../source';

export const uuid = randomUUID;
export const unknown = { state: 'UNKNOWN' } as const;
export const na = { state: 'NOT_APPLICABLE' } as const;
export function sourceInput(text = 'Casa azul.\nOtra frase.\nCasa azul.'): SourceInput {
	let offset = 0;
	const passages = text.split('\n').flatMap((line) => {
		const range = { start: offset, end: offset + line.length };
		offset += line.length + 1;
		return line.trim() ? [range] : [];
	});
	return { text, passages, segmentationVersion: 'synthetic-lines-v1' };
}
export const source = (text?: string) => prepareSource(sourceInput(text));
export const policy = { version: 'synthetic-policy-v1', maxWords: 4, maxSentences: 2 };
export const metadata = { analyzerVersion: 'synthetic-v1', analyzedAt: '2026-12-03T00:00:00.000Z' };

export function entry(
	lemma: string,
	partOfSpeech: 'NOUN' | 'VERB' = 'NOUN',
	spelling?: string,
): DictionaryWrite {
	const entryId = uuid(),
		evidence = uuid(),
		revision = uuid(),
		form = uuid();
	const data: DictionaryWrite = {
		identity: { id: entryId, language: 'es', lemma, partOfSpeech, homographIndex: 0 },
		morphology: null,
		senses: [
			{
				id: uuid(),
				entryId,
				displayOrder: 0,
				lexicalProperties: { verbClass: na },
				englishTranslations: ['synthetic supported meaning'],
				usage: [],
				comparisons: [],
				evidenceIds: [evidence],
			},
		],
		forms: [],
		analyses: [],
		variants: [],
		formations: [],
		enrichment: enrichmentStageSchema.options.map((stage) => ({
			stage,
			state: 'PENDING',
			completedAt: null,
			evidenceIds: [],
		})),
	};
	if (spelling) {
		data.forms = [{ id: form, language: 'es', spelling }];
		data.morphology = {
			id: revision,
			entryId,
			coverage: 'PARTIAL',
			importedAnalysisCount: 1,
			schemaVersion: 'lexical-v1',
			importedAt: metadata.analyzedAt,
			evidenceIds: [evidence],
		};
		data.analyses = [
			{
				id: uuid(),
				entryId,
				formId: form,
				revisionId: revision,
				varietyIds: [],
				evidenceIds: [evidence],
				grammar:
					partOfSpeech === 'NOUN'
						? {
								partOfSpeech,
								gender: { state: 'KNOWN', value: 'FEMININE' },
								number: { state: 'KNOWN', value: 'SINGULAR' },
								isProperNoun: { state: 'KNOWN', value: false },
							}
						: {
								partOfSpeech,
								gender: na,
								number: unknown,
								person: unknown,
								verbForm: { state: 'KNOWN', value: 'FINITE' },
								mood: { state: 'KNOWN', value: 'INDICATIVE' },
								tense: { state: 'KNOWN', value: 'PRETERITE' },
								voice: unknown,
								regularity: unknown,
							},
			},
		];
	}
	return dictionaryWriteSchema.parse(data);
}

/** Structurally valid synthetic analysis, without calling any AI. */
export function result(input: ActivityAnalysisInput): ActivityAnalysisResult {
	return {
		requestId: input.requestId,
		sentences: input.sentences.map((s) => ({
			sentenceId: s.sentenceId,
			literalEnglish: 'Synthetic literal',
			naturalEnglish: 'Synthetic natural',
			interpretation: 'SUPPORTED',
			learningInsight: null,
		})),
		interpretations: input.occurrences.map((o) => ({
			occurrenceId: o.occurrenceId,
			state: 'UNRESOLVED',
			selectedAnalysisId: null,
			selectedProposalId: null,
			role: unknown,
			reflexive: unknown,
			reciprocal: unknown,
		})),
		proposals: [],
	};
}

export function deferred<T>() {
	let resolve!: (value: T) => void;
	const promise = new Promise<T>((done) => {
		resolve = done;
	});
	return { promise, resolve };
}
