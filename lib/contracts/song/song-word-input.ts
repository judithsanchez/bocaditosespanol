import { id } from '../shared/id';
import { uniqueIds } from '../shared/unique-ids';
import { z } from 'zod';
export const songWordInputSchema = z
	.object({
		songId: id,
		entryId: id,
		senseIds: uniqueIds,
	})
	.strict();
export type SongWordInput = z.infer<typeof songWordInputSchema>;
