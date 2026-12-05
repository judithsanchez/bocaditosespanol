import { emotionFeatureSchema } from './features/emotion';
import { interjectionTypeFeatureSchema } from './features/interjection-type';
import { pos } from './pos';
import { z } from 'zod';
export const interjectionGrammarSchema = z
	.object({
		partOfSpeech: pos('INTERJECTION'),
		emotion: emotionFeatureSchema,
		interjectionType: interjectionTypeFeatureSchema,
	})
	.strict();
export type InterjectionGrammar = z.infer<typeof interjectionGrammarSchema>;
