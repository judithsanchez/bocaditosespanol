import { feature } from './feature';
import { prepositionGrammarContractsWithSchema } from './features/contraction-target';
import { prepositionTypeFeatureSchema } from './features/preposition-type';
import { pos } from './pos';
import { z } from 'zod';
export const prepositionGrammarSchema = z
	.object({
		partOfSpeech: pos('PREPOSITION'),
		prepositionType: prepositionTypeFeatureSchema,
		contractsWith: feature(z.array(prepositionGrammarContractsWithSchema).min(1)),
	})
	.strict();
export type PrepositionGrammar = z.infer<typeof prepositionGrammarSchema>;
