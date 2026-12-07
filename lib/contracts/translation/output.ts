import { z } from 'zod/v4';
import { sentenceTranslationSchema } from './sentence-result';
export const translationOutputSchema = z
	.object({ sentences: z.array(sentenceTranslationSchema) })
	.strict();
export type TranslationOutput = z.infer<typeof translationOutputSchema>;
