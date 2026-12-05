import { z } from 'zod';
export const partOfSpeechSchema = z.enum([
	'NOUN',
	'VERB',
	'ADJECTIVE',
	'ADVERB',
	'PRONOUN',
	'DETERMINER',
	'ARTICLE',
	'PREPOSITION',
	'CONJUNCTION',
	'INTERJECTION',
	'NUMERAL',
]);
export type PartOfSpeech = z.infer<typeof partOfSpeechSchema>;
