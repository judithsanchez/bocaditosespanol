import { adjectiveTypeFeatureSchema } from './features/adjective-type';
import { comparisonFormationFeatureSchema } from './features/comparison-formation';
import { degreeFeatureSchema } from './features/degree';
import { boolFeature } from './features/boolean';
import { nominal } from './nominal';
import { pos } from './pos';
import { z } from 'zod';
export const adjectiveGrammarSchema = z
	.object({
		partOfSpeech: pos('ADJECTIVE'),
		adjectiveType: adjectiveTypeFeatureSchema.default({ state: 'UNKNOWN' }),
		comparisonFormation: comparisonFormationFeatureSchema.default({ state: 'UNKNOWN' }),
		degree: degreeFeatureSchema.default({ state: 'UNKNOWN' }),
		...nominal,
		participialOrigin: boolFeature,
	})
	.strict();
export type AdjectiveGrammar = z.infer<typeof adjectiveGrammarSchema>;
