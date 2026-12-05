import { adverbTypeFeatureSchema } from './features/adverb-type';
import { boolFeature } from './features/boolean';
import { pos } from './pos';
import { z } from 'zod';
export const adverbGrammarSchema = z
	.object({
		partOfSpeech: pos('ADVERB'),
		adverbType: adverbTypeFeatureSchema,
		usesMente: boolFeature,
	})
	.strict();
export type AdverbGrammar = z.infer<typeof adverbGrammarSchema>;
