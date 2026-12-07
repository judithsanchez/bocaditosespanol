import { z } from 'zod/v4';
import { VOCABULARY_LEVELS } from '../vocabulary/distribution';
// ELELex-derived; null means no level is known and the word is always highlighted.
export const wordLevelSchema = z.enum(VOCABULARY_LEVELS).nullable();
export type WordLevel = z.infer<typeof wordLevelSchema>;
