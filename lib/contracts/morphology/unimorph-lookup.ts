import { count } from '../shared/count';
import { lemmaParadigmSchema } from './lemma-paradigm';
import { nonempty } from './nonempty';
import { toolResultSchema } from './tool-result';
import { z } from 'zod';
export const unimorphLookupSchema = z
	.object({
		fallback: z.map(nonempty, toolResultSchema),
		paradigms: z.map(nonempty, lemmaParadigmSchema),
		scans: count,
	})
	.strict()
	.superRefine((v, ctx) => {
		if (
			[...v.fallback.values()].some((s) => s.tool !== 'UNIMORPH') ||
			[...v.paradigms].some(([key, p]) => key !== p.key)
		) {
			ctx.addIssue({ code: 'custom', message: 'Wrong tool or paradigm map key' });
		}
	});
export type UnimorphLookup = z.infer<typeof unimorphLookupSchema>;
