import { z } from 'zod';
import { canonicalSpellingSchema } from '../shared/canonical-spelling';
export const ownerCorrectionSchema = z
	.object({
		id: z.string().uuid(),
		sourceDigest: z.string().regex(/^[a-f0-9]{64}$/),
		sourceStart: z.number().int().nonnegative(),
		sourceEnd: z.number().int().positive(),
		form: canonicalSpellingSchema,
		// PROPER_NAME (owner request 2026-12-07): a person/place name; targetForm is an optional corrected spelling.
		action: z.enum(['FOREIGN_LANGUAGE', 'CONTEXTUAL_COMPLETION', 'PROPER_NAME']),
		targetForm: canonicalSpellingSchema.nullable(),
	})
	.strict()
	.superRefine((v, ctx) => {
		if (
			v.sourceEnd <= v.sourceStart ||
			(v.action === 'FOREIGN_LANGUAGE' && v.targetForm !== null) ||
			(v.action === 'CONTEXTUAL_COMPLETION' && v.targetForm === null)
		)
			ctx.addIssue({ code: 'custom', message: 'Invalid owner correction' });
	});
export type OwnerCorrection = z.infer<typeof ownerCorrectionSchema>;
