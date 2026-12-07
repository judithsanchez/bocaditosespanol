import { z } from 'zod';
import { searchTextSchema } from './search-text';
import { lrclibSearchRecordSchema } from '../providers/lrclib/raw/search-record';
export const lrclibSearchQuerySchema = z.object({ q: searchTextSchema.min(3) }).strict();
export const lrclibSearchResponseSchema = z
	.object({
		items: z
			.array(
				lrclibSearchRecordSchema.extend({ savedSongId: z.string().uuid().nullable() }).strict(),
			)
			.max(20),
		limit: z.literal(20),
	})
	.strict();
export type LrclibSearchResponse = z.infer<typeof lrclibSearchResponseSchema>;
