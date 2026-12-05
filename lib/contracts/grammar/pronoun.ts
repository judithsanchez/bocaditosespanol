import { grammaticalCaseFeatureSchema } from './features/grammatical-case';
import { person } from './features/person';
import { pronounTypeFeatureSchema } from './features/pronoun-type';
import { nominal } from './nominal';
import { pos } from './pos';
import { z } from 'zod';
export const pronounGrammarSchema = z
	.object({
		partOfSpeech: pos('PRONOUN'),
		...nominal,
		person,
		pronounType: pronounTypeFeatureSchema,
		grammaticalCase: grammaticalCaseFeatureSchema,
	})
	.strict();
export type PronounGrammar = z.infer<typeof pronounGrammarSchema>;
