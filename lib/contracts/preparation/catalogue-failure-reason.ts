import { z } from 'zod';
export const cataloguePreparationResultFailedReasonSchema = z.enum([
	'SOURCE_UNAVAILABLE',
	'COUNTING_SCOPE_FAILED',
]);
export type CataloguePreparationResultFailedReason = z.infer<
	typeof cataloguePreparationResultFailedReasonSchema
>;
