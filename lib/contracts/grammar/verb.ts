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
