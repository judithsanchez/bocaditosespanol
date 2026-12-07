import { partOfSpeechSchema } from '../grammar/part-of-speech';
import { nonempty } from './nonempty';
import { z } from 'zod';
export const lemmaReferenceSchema = z
	.object({ lemma: nonempty, partOfSpeech: partOfSpeechSchema })
	.strict();
export type LemmaReference = z.infer<typeof lemmaReferenceSchema>;
