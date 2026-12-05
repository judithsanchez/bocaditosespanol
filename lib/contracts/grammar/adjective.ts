import { boolFeature } from './features/boolean';
import { nominal } from './nominal';
import { pos } from './pos';
import { z } from 'zod';
export const adjectiveGrammarSchema = z
	.object({ partOfSpeech: pos('ADJECTIVE'), ...nominal, participialOrigin: boolFeature })
	.strict();
export type AdjectiveGrammar = z.infer<typeof adjectiveGrammarSchema>;
