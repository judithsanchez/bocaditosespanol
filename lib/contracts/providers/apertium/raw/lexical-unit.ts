import { z } from 'zod';
// Unknown tag values remain valid raw evidence; the reviewed tag inventory classifies coverage.
export const apertiumLexicalUnitSchema = z
	.object({
		lemma: z
			.string()
			.min(1)
			.refine((value) => !!value.trim()),
		tags: z
			.array(
				z
					.string()
					.min(1)
					.max(100)
					.regex(/^[^<>\s;]+$/u),
			)
			.min(1)
			.max(100),
	})
	.strict();
export type ApertiumLexicalUnit = z.infer<typeof apertiumLexicalUnitSchema>;
