import { referenceKindSchema } from './reference-kind';
import { text } from './text';
import { z } from 'zod';
export const referenceSchema = z
	.object({
		kind: referenceKindSchema,
		word: text,
		extra: text.nullable(),
		lookupAllowed: z.boolean(),
	})
	.strict();
export type Reference = z.infer<typeof referenceSchema>;
