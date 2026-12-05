import { conjunctionTypeFeatureSchema } from './features/conjunction-type';
import { functionFeatureSchema } from './features/function';
import { pos } from './pos';
import { z } from 'zod';
export const conjunctionGrammarSchema = z
	.object({
		partOfSpeech: pos('CONJUNCTION'),
		conjunctionType: conjunctionTypeFeatureSchema,
		function: functionFeatureSchema,
	})
	.strict();
export type ConjunctionGrammar = z.infer<typeof conjunctionGrammarSchema>;
