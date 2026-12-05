import { z } from 'zod';
import { rawForm } from './form';
import { rawSense } from './sense';
import { text } from './text';
// Strip unknown fields: examples, quotations, audio and etymology prose are not retained.
export const rawEntry = z.object({
	word: text,
	lang_code: z.literal('es'),
	pos: text,
	etymology_number: z.union([z.string(), z.number()]).optional(),
	senses: z.array(rawSense).max(1000).default([]),
	forms: z.array(rawForm).max(10000).default([]),
});
export type RawEntry = z.infer<typeof rawEntry>;
