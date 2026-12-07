import { z } from 'zod';
export const recordSchema = z.object({
	id: z.number().int().positive(),
	instrumental: z.boolean(),
	plainLyrics: z.string().nullable(),
	syncedLyrics: z.string().nullable(),
});
export type Record = z.infer<typeof recordSchema>;
