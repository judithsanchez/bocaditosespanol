import { boolFeature } from './features/boolean';
import { nominal } from './nominal';
import { pos } from './pos';
import { z } from 'zod';
export const nounGrammarSchema = z
	.object({ partOfSpeech: pos('NOUN'), ...nominal, isProperNoun: boolFeature })
	.strict();
export type NounGrammar = z.infer<typeof nounGrammarSchema>;
