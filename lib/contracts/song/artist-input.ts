import { text } from '../shared/text';
import { z } from 'zod';
export const artistInputSchema = z.object({ name: text }).strict();
export type ArtistInput = z.infer<typeof artistInputSchema>;
