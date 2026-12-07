import { id } from '../shared/id';
import { cataloguePreparationResultFailedReasonSchema } from './catalogue-failure-reason';
import { z } from 'zod';
export const cataloguePreparationResultFailedSchema = z
	.object({
		requestId: id,
		songId: id,
		state: z.literal('FAILED'),
		reason: cataloguePreparationResultFailedReasonSchema,
	})
	.strict();
export type CataloguePreparationResultFailed = z.infer<
	typeof cataloguePreparationResultFailedSchema
>;
