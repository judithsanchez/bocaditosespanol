import { z } from 'zod';
import { songWordInputSchema } from './song-word-input';
export const automaticWordSelectionSchema = songWordInputSchema;
export type AutomaticWordSelection = z.infer<typeof automaticWordSelectionSchema>;
