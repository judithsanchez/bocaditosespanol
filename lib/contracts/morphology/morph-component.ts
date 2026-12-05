import { grammarSchema } from '../grammar/grammar';
import { nonempty } from './nonempty';
import { z } from 'zod';
export const morphComponentSchema = z
	.object({
		lemma: nonempty,
		grammar: grammarSchema,
		nativeTags: z.array(nonempty),
		unmappedTags: z.array(nonempty),
		conflictingTags: z.array(nonempty).default([]),
	})
	.strict()
	.refine(
		(c) =>
			c.unmappedTags.every((t) => c.nativeTags.includes(t)) &&
			c.conflictingTags.every((t) => c.unmappedTags.includes(t)),
		'Unmapped tags must belong to the source',
	);
export type MorphComponent = z.infer<typeof morphComponentSchema>;
