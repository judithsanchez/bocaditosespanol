import { id } from '../shared/id';
import { grammarAggregateSchema } from '../song/grammar-aggregate';
import { z } from 'zod';
export const cataloguePreparationResultPreparedSchema = z
	.object({ requestId: id, state: z.literal('PREPARED'), grammar: grammarAggregateSchema })
	.strict();
export type CataloguePreparationResultPrepared = z.infer<
	typeof cataloguePreparationResultPreparedSchema
>;
