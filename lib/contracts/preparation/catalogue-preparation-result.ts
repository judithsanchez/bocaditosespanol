import { cataloguePreparationResultFailedSchema } from './failed-catalogue';
import { cataloguePreparationResultPreparedSchema } from './prepared-catalogue';
import { z } from 'zod';
export const cataloguePreparationResultSchema = z.discriminatedUnion('state', [
	cataloguePreparationResultPreparedSchema,
	cataloguePreparationResultFailedSchema,
]);
export type CataloguePreparationResult = z.infer<typeof cataloguePreparationResultSchema>;
