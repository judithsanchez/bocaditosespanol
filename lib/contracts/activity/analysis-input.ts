import { id } from '../shared/id';
import { occurrenceSchema } from './occurrence';
import { sentenceSchema } from './sentence';
import { z } from 'zod';
export const activityAnalysisInputSchema = z
	.object({
		requestId: id,
		songId: id.nullable(),
		sentences: z.array(sentenceSchema).min(1),
		occurrences: z.array(occurrenceSchema),
	})
	.strict()
	.superRefine((v, ctx) => {
		const invalid = (message: string) => ctx.addIssue({ code: 'custom', message });
		const sentences = new Map(v.sentences.map((s) => [s.sentenceId, s.content]));
		if (sentences.size !== v.sentences.length) invalid('Duplicate sentence IDs');
		if (new Set(v.occurrences.map((o) => o.occurrenceId)).size !== v.occurrences.length)
			invalid('Duplicate occurrence IDs');
		for (const o of v.occurrences) {
			const sentence = sentences.get(o.sentenceId);
			// Offsets use JavaScript UTF-16 code units in original text; end is exclusive.
			if (
				sentence === undefined ||
				o.end <= o.start ||
				o.end > sentence.length ||
				sentence.slice(o.start, o.end) !== o.surface
			) {
				invalid('Target occurrence does not match its original sentence span');
			}
		}
	});
export type ActivityAnalysisInput = z.infer<typeof activityAnalysisInputSchema>;
