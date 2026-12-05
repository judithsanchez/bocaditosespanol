import { boolFeature } from './features/boolean';
import { animacyFeatureSchema } from './features/animacy';
import { pronounPositionFeatureSchema } from './features/pronoun-position';
import { grammaticalCaseFeatureSchema } from './features/grammatical-case';
import { person } from './features/person';
import { pronounTypeFeatureSchema } from './features/pronoun-type';
import { nominal } from './nominal';
import { pos } from './pos';
import { z } from 'zod';
export const pronounGrammarSchema = z
	.object({
		partOfSpeech: pos('PRONOUN'),
		reflexive: boolFeature.default({ state: 'UNKNOWN' }),
		pronounPosition: pronounPositionFeatureSchema.default({ state: 'UNKNOWN' }),
		animacy: animacyFeatureSchema.default({ state: 'UNKNOWN' }),
		...nominal,
		person,
		pronounType: pronounTypeFeatureSchema,
		grammaticalCase: grammaticalCaseFeatureSchema,
	})
	.strict();
export type PronounGrammar = z.infer<typeof pronounGrammarSchema>;
