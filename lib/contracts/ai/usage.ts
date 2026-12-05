import { z } from 'zod';
import { geographySchema } from './geography';
import { integer } from './integer';
import { speedSchema } from './speed';
import { tierSchema } from './tier';
export const usageSchema = z
	.object({
		input: integer,
		output: integer,
		cacheRead: integer,
		cacheWrite: integer,
		cacheWrite5m: integer.nullable(),
		cacheWrite1h: integer.nullable(),
		serverToolRequests: integer,
		tier: tierSchema,
		speed: speedSchema,
		geography: geographySchema,
	})
	.strict();
export type TokenUsage = z.infer<typeof usageSchema>;
