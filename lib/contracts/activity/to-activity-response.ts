import { toDictionaryMinimum } from '../dictionary/to-dictionary-minimum';
import { dictionaryWriteSchema } from '../dictionary/write';
import { ACTIVITY_CONTRACT_VERSION } from './activity-contract-version';
import { activityAnalysisInputSchema } from './analysis-input';
import { ActivityResponse, activityResponseSchema } from './response';
import { validateActivityResult } from './validate-activity-result';
import { wordResolutionSchema } from './word-resolution';
import { z } from 'zod';
export function toActivityResponse(
	input: unknown,
	output: unknown,
	wordInput: unknown,
	dictionaryInput: unknown,
): ActivityResponse {
	const request = activityAnalysisInputSchema.parse(input);
	const result = validateActivityResult(request, output);
	const resolutions = z.array(wordResolutionSchema).parse(wordInput);
	const words = new Map(resolutions.map((w) => [w.occurrenceId, w]));
	if (
		words.size !== resolutions.length ||
		words.size !== request.occurrences.length ||
		request.occurrences.some((o) => !words.has(o.occurrenceId))
	)
		throw new Error('Word resolution coverage mismatch');
	const dictionaries = z.array(dictionaryWriteSchema).parse(dictionaryInput);
	const entries = new Map(dictionaries.map((d) => [d.identity.id, toDictionaryMinimum(d)]));
	if (entries.size !== dictionaries.length) throw new Error('Duplicate dictionary entries');
	for (const w of resolutions) {
		if (w.entryIds.some((entryId) => !entries.has(entryId)))
			throw new Error('Unknown accepted dictionary entry');
	}
	const translated = new Map(result.sentences.map((s) => [s.sentenceId, s]));
	return activityResponseSchema.parse({
		schemaVersion: ACTIVITY_CONTRACT_VERSION,
		songId: request.songId,
		sentences: request.sentences.map((s) => ({ ...s, ...translated.get(s.sentenceId)! })),
		words: request.occurrences.map((o) => {
			const { occurrenceId, sentenceId, surface, start, end } = o;
			const span = { occurrenceId, sentenceId, surface, start, end };
			const w = words.get(occurrenceId)!;
			const minimums = w.entryIds.flatMap((entryId) => entries.get(entryId) ?? []);
			return minimums.length
				? { ...span, available: true, entries: minimums }
				: { ...span, available: false };
		}),
	});
}
