import { z } from 'zod/v4';

/** A saved spelling association, not a new contextual meaning decision. */
export const wordAssociationSchema = z
	.object({
		standardForm: z.string().min(1),
		entryIds: z.array(z.string().uuid()).min(1),
		state: z.enum(['CANDIDATE', 'ACCEPTED']),
	})
	.strict();
export type WordAssociation = z.infer<typeof wordAssociationSchema>;
