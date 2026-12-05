import { text } from './text';
import { lexicalKey } from './lexical-key';
import { z } from 'zod';

// Durable lexical identity; original lyric capitalization belongs to temporary occurrences.
export const canonicalSpellingSchema = text.refine(
	(value) => value === lexicalKey(value),
	'Expected lowercase NFC spelling',
);
export type CanonicalSpelling = z.infer<typeof canonicalSpellingSchema>;
