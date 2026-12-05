import { z } from 'zod';
import { grammarSchema } from '../grammar/grammar';
/** Ordered components belong together; they are not competing whole-word meanings. */
export const clarificationDecompositionSchema = z
	.object({
		source: z.enum(['APERTIUM', 'UNIMORPH']),
		components: z
			.array(
				z
					.object({
						lemma: z.string().min(1),
						grammar: grammarSchema,
						englishMeanings: z.array(z.string().min(1)),
					})
					.strict(),
			)
			.min(1),
	})
	.strict();
export type ClarificationDecomposition = z.infer<typeof clarificationDecompositionSchema>;
