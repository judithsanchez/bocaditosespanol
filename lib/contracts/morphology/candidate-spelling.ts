import { z } from 'zod';
// Conservative single-word import boundary; compound/derivation markers need their own mapping.
export const spelling = z
	.string()
	.max(200)
	.regex(/^[\p{L}\p{M}\p{N}]+(?:[-'’][\p{L}\p{M}\p{N}]+)*$/u);
export type Spelling = z.infer<typeof spelling>;
