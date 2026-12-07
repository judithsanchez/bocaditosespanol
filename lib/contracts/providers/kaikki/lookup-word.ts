import { z } from 'zod';
export const lookupWordSchema = z
	.string()
	.max(100)
	.regex(/^['’]?[\p{L}\p{M}\p{N}]+(?:[-'’][\p{L}\p{M}\p{N}]+)*['’]?$/u);
export type LookupWord = z.infer<typeof lookupWordSchema>;
