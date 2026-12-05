import { numeralTypeFeatureSchema } from './features/numeral-type';
import { nominal } from './nominal';
import { pos } from './pos';
import { z } from 'zod';
export const numeralGrammarSchema = z
	.object({ partOfSpeech: pos('NUMERAL'), ...nominal, numeralType: numeralTypeFeatureSchema })
	.strict();
export type NumeralGrammar = z.infer<typeof numeralGrammarSchema>;
