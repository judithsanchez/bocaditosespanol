import { determinerTypeFeatureSchema } from './features/determiner-type';
import { nominal } from './nominal';
import { pos } from './pos';
import { z } from 'zod';
export const determinerGrammarSchema = z
	.object({
		partOfSpeech: pos('DETERMINER'),
		...nominal,
		determinerType: determinerTypeFeatureSchema,
	})
	.strict();
export type DeterminerGrammar = z.infer<typeof determinerGrammarSchema>;
