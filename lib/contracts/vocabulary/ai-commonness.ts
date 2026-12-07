import { z } from 'zod';
export const aiCommonnessEstimateSchema = z.enum([
	'VERY_COMMON',
	'COMMON',
	'LESS_COMMON',
	'RARE',
	'UNKNOWN',
]);
export type AiCommonnessEstimate = z.infer<typeof aiCommonnessEstimateSchema>;
