import { grammarTopicCodeSchema } from '../song/grammar-topic-code';
import { catalogueFilterMatchSchema } from './catalogue-filter-match';
import { z } from 'zod';
// Combination is explicit so an adapter cannot silently choose AND versus OR.
// This supports backend queries without selecting a frontend filter design.
export const catalogueFilterSchema = z
	.object({
		topicCodes: z
			.array(grammarTopicCodeSchema)
			.min(1)
			.refine((xs) => new Set(xs).size === xs.length, 'Duplicate filter topics'),
		match: catalogueFilterMatchSchema,
	})
	.strict();
export type CatalogueFilter = z.infer<typeof catalogueFilterSchema>;
