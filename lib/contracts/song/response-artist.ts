import { id } from '../shared/id';
import { text } from '../shared/text';
import { z } from 'zod';
export const songResponseArtistsSchema = z.object({ id, name: text }).strict();
export type SongResponseArtists = z.infer<typeof songResponseArtistsSchema>;
