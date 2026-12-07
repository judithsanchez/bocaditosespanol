import { z } from 'zod/v4';
const translation = z
	.object({
		id: z.string().uuid(),
		text: z.string(),
		displayOrder: z.number().int(),
		deleted: z.boolean(),
	})
	.strict();
export const meaningReviewSchema = z.array(
	z
		.object({
			id: z.string().uuid(),
			lemma: z.string(),
			partOfSpeech: z.string(),
			senses: z.array(
				z
					.object({
						id: z.string().uuid(),
						displayOrder: z.number().int(),
						state: z.string(),
						meaningKind: z.string(),
						deleted: z.boolean(),
						translations: z.array(translation),
					})
					.strict(),
			),
		})
		.strict(),
);
export const meaningDecisionSchema = z
	.object({
		entryId: z.string().uuid(),
		senseId: z.string().uuid(),
		translationId: z.string().uuid().optional(),
		action: z.enum(['UP', 'DOWN', 'DELETE', 'RESTORE']),
	})
	.strict();
export type MeaningDecision = z.infer<typeof meaningDecisionSchema>;
