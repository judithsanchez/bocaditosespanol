import { z } from 'zod';
import { version } from '../shared/version';
import { displayOnlySpanSchema } from './display-only-span';
import { rangeSchema } from './range';
export const sourceInputSchema = z
	.object({
		text: z.string().min(1),
		segmentationVersion: version,
		// Explicit passage boundaries; sentence boundaries may be computed by Intl.
		passages: z.array(rangeSchema).min(1),
		sentences: z.array(rangeSchema).min(1).optional(),
		// Caller-reviewed classifications, never inferred from spelling or parentheses alone.
		displayOnlySpans: z.array(displayOnlySpanSchema).default([]),
	})
	.strict();
export type SourceInput = z.input<typeof sourceInputSchema>;
