import { degreeFeatureSchema } from './features/degree';
import { adverbTypeFeatureSchema } from './features/adverb-type';
import { pos } from './pos';
import { z } from 'zod';
export const adverbGrammarSchema = z
	.object({
		partOfSpeech: pos('ADVERB'),
		degree: degreeFeatureSchema.default({ state: 'UNKNOWN' }),
		adverbType: adverbTypeFeatureSchema,
	})
	.strict();
export type AdverbGrammar = z.infer<typeof adverbGrammarSchema>;
