import { z } from 'zod';
import { lrclibSongMetadataSchema } from './song-metadata';
/** v2 beta metadata only; unknown upstream fields are stripped. */
export const lrclibSearchRecordSchema = lrclibSongMetadataSchema.extend({
	albumName: z.string(),
	duration: z.number().finite().nonnegative(),
	instrumental: z.boolean(),
	hasPlainLyrics: z.boolean(),
	hasSyncedLyrics: z.boolean(),
});
export type LrclibSearchRecord = z.infer<typeof lrclibSearchRecordSchema>;
