import { z } from 'zod';
// Unknown is not a negative answer. N/A is not an unknown answer.
export const feature = <T extends z.ZodTypeAny>(value: T) =>
	z.discriminatedUnion('state', [
		z.object({ state: z.literal('KNOWN'), value }).strict(),
		z.object({ state: z.literal('UNKNOWN') }).strict(),
		z.object({ state: z.literal('NOT_APPLICABLE') }).strict(),
	]);
