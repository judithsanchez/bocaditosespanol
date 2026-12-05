import { id } from '../shared/id';
import { z } from 'zod';
// Advance catalogue work: no learner level, excerpt, translation or raw provider payload.
export const cataloguePreparationRequestSchema = z.object({ requestId: id, songId: id }).strict();
export type CataloguePreparationRequest = z.infer<typeof cataloguePreparationRequestSchema>;
