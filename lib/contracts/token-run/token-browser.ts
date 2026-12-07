import { z } from 'zod/v4';
import { tokenRunWordSchema } from './result';
export const tokenBrowserQuerySchema = z
	.object({
		q: z.string().max(200).default(''),
		cursor: z.string().max(200).optional(),
	})
	.strict();
export const tokenBrowserPageSchema = z
	.object({
		items: z.array(
			z.object({ form: z.string(), recorded: z.boolean(), dictionary: z.boolean() }).strict(),
		),
		nextCursor: z.string().nullable(),
	})
	.strict();
export const tokenBrowserDetailSchema = z
	.object({
		form: z.string(),
		recorded: z.array(tokenRunWordSchema),
		truncated: z.boolean(),
	})
	.strict();
