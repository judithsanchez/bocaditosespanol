import { z } from 'zod';
import { partOfSpeechSchema } from '../grammar/part-of-speech';
import { lexicalKey } from '../shared/lexical-key';

export const vocabularyTargetSchema = z
	.object({
		lemma: z
			.string()
			.min(1)
			.max(200)
			.refine((s) => s === lexicalKey(s), 'Canonical lowercase lemma required'),
		partOfSpeech: partOfSpeechSchema,
	})
	.strict();
export type VocabularyTarget = z.infer<typeof vocabularyTargetSchema>;
