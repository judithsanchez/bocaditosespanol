import { searchTextSchema } from './search-text';
import { z } from 'zod';
import { pageQuerySchema } from './pagination';
import { partOfSpeechSchema } from '../grammar/part-of-speech';
export const dictionaryQuerySchema = pageQuerySchema
	.extend({
		q: searchTextSchema.optional(),
		partOfSpeech: partOfSpeechSchema.optional(),
	})
	.strict();
export const dictionaryLookupQuerySchema = pageQuerySchema
	.extend({ form: searchTextSchema })
	.strict();
export const analysisQuerySchema = pageQuerySchema
	.extend({ form: searchTextSchema.optional() })
	.strict();
export const reviewQuerySchema = dictionaryQuerySchema
	.extend({ state: z.enum(['CANDIDATE', 'ACCEPTED', 'REJECTED']).optional() })
	.strict();
export type DictionaryQuery = z.infer<typeof dictionaryQuerySchema>;
