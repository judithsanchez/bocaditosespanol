import { unimorphFeatureBundleSchema } from './feature-bundle';
import { z } from 'zod';
import { unimorphFieldSchema } from './field';

// Exactly three TSV columns: lemma, written form, semicolon-separated features.
export const unimorphRowSchema = z.tuple([
	unimorphFieldSchema,
	unimorphFieldSchema,
	unimorphFeatureBundleSchema,
]);
export type UnimorphRow = z.infer<typeof unimorphRowSchema>;
