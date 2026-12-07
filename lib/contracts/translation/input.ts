import { z } from 'zod/v4';
export const translationInputSchema = z
	.object({
		sentences: z.array(z.object({ sentenceId: z.string(), text: z.string() }).strict()),
		context: z
			.object({ previousSentence: z.string().nullable(), nextSentence: z.string().nullable() })
			.strict(),
		targetLanguage: z.literal('en'),
	})
	.strict();
export type TranslationInput = z.infer<typeof translationInputSchema>;
