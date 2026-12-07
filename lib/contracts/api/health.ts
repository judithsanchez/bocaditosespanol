import { z } from 'zod';
export const healthSchema = z
	.object({
		status: z.literal('ok'),
		apiVersion: z.literal('v1'),
		audience: z.enum(['LEARNER', 'ADMIN']),
	})
	.strict();
