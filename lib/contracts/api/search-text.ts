import { z } from 'zod';
/** Reject control characters before they reach SQL text parameters. */
export const searchTextSchema = z
	.string()
	.trim()
	.min(1)
	.max(120)
	.regex(/^[^\p{Cc}]+$/u);
