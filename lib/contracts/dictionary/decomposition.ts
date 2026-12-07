import { z } from 'zod/v4';
export const decompositionInputSchema = z
	.object({
		form: z.string().min(1).max(200),
		direct: z.boolean(),
		components: z
			.array(
				z
					.object({ lemma: z.string().min(1).max(200), partOfSpeech: z.string().min(1).max(200) })
					.strict(),
			)
			.min(2)
			.max(20),
	})
	.strict();
export type DecompositionInput = z.infer<typeof decompositionInputSchema>;
export const dictionaryDecompositionSchema = z
	.object({
		id: z.string().uuid(),
		form: z.string(),
		state: z.enum(['ACCEPTED', 'CANDIDATE']),
		components: z
			.array(
				z
					.object({
						lemma: z.string(),
						partOfSpeech: z.string(),
						entryId: z.string().uuid().nullable(),
					})
					.strict(),
			)
			.min(2),
	})
	.strict();
export type DictionaryDecomposition = z.infer<typeof dictionaryDecompositionSchema>;
export const decompositionLookupQuerySchema = z
	.object({ form: z.string().trim().min(1).max(200) })
	.strict();
export const decompositionLookupSchema = z.array(dictionaryDecompositionSchema);
