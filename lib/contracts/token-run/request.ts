import { z } from 'zod/v4';
export const tokenRunRequestSchema = z.union([
	z.object({ recordId: z.number().int().positive() }).strict(),
	z.object({ lyrics: z.string().min(1).max(100000) }).strict(),
]);
export type TokenRunRequest = z.infer<typeof tokenRunRequestSchema>;
