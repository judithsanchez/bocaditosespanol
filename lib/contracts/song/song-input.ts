import { id } from '../shared/id';
import { text } from '../shared/text';
import { z } from 'zod';
// Ordered artist IDs preserve the credit order; this is not lyric ordering.
export const songInputSchema = z
	.object({
		youtubeVideoId: text,
		title: text,
		artistIds: z
			.array(id)
			.min(1)
			.refine((ids) => new Set(ids).size === ids.length, 'Duplicate artist identifiers'),
	})
	.strict();
export type SongInput = z.infer<typeof songInputSchema>;
