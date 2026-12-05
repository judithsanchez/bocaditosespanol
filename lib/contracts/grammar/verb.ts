import { attachedPronounSchema } from './attached-pronoun';
import { nonfiniteTimeFeatureSchema } from './features/nonfinite-time';
import { subjunctiveVariantFeatureSchema } from './features/subjunctive-variant';
import { addressFormalityFeatureSchema } from './features/address-formality';
import { polarityFeatureSchema } from './features/polarity';
import { aspectFeatureSchema } from './features/aspect';
import { moodFeatureSchema } from './features/mood';
import { person } from './features/person';
import { regularityFeatureSchema } from './features/regularity';
import { tenseFeatureSchema } from './features/tense';
import { verbFormFeatureSchema } from './features/verb-form';
import { voiceFeatureSchema } from './features/voice';
import { nominal } from './nominal';
import { pos } from './pos';
import { z } from 'zod';
export const verbGrammarSchema = z
	.object({
		partOfSpeech: pos('VERB'),
		attachedPronouns: z.array(attachedPronounSchema).default([]),
		aspect: aspectFeatureSchema.default({ state: 'UNKNOWN' }),
		polarity: polarityFeatureSchema.default({ state: 'UNKNOWN' }),
		addressFormality: addressFormalityFeatureSchema.default({ state: 'UNKNOWN' }),
		subjunctiveVariant: subjunctiveVariantFeatureSchema.default({ state: 'UNKNOWN' }),
		nonfiniteTime: nonfiniteTimeFeatureSchema.default({ state: 'UNKNOWN' }),
		...nominal,
		person,
		verbForm: verbFormFeatureSchema,
		mood: moodFeatureSchema,
		tense: tenseFeatureSchema,
		voice: voiceFeatureSchema,
		regularity: regularityFeatureSchema,
	})
	.strict();
export type VerbGrammar = z.infer<typeof verbGrammarSchema>;
