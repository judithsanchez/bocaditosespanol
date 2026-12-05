import { animacyFeatureSchema } from './features/animacy';
import { properNounTypeFeatureSchema } from './features/proper-noun-type';
import { boolFeature } from './features/boolean';
import { nominal } from './nominal';
import { pos } from './pos';
import { z } from 'zod';
export const nounGrammarSchema = z
	.object({
		partOfSpeech: pos('NOUN'),
		isAcronym: boolFeature.default({ state: 'UNKNOWN' }),
		properNounType: properNounTypeFeatureSchema.default({ state: 'UNKNOWN' }),
		animacy: animacyFeatureSchema.default({ state: 'UNKNOWN' }),
		...nominal,
		isProperNoun: boolFeature,
	})
	.strict();
export type NounGrammar = z.infer<typeof nounGrammarSchema>;
