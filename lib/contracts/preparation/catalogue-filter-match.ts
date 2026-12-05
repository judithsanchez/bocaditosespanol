import { z } from 'zod';
export const catalogueFilterMatchSchema = z.enum(['ALL', 'ANY']);
export type CatalogueFilterMatch = z.infer<typeof catalogueFilterMatchSchema>;
