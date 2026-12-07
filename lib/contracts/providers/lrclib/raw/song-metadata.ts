import { z } from 'zod';
/** Exact provider display credit; not a verified global artist identity. */
export const lrclibSongMetadataSchema = z.object({
	id: z.number().int().positive(),
	trackName: z.string().trim().min(1),
	artistName: z.string().trim().min(1),
});
export type LrclibSongMetadata = z.infer<typeof lrclibSongMetadataSchema>;
