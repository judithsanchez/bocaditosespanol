import { id } from '../shared/id';
import { ownerOverrideSchema } from '../shared/owner-override';
import { z } from 'zod';
export const selectedMeaningSchema = z
	.object({
		senseId: id,
		automaticSelected: z.boolean(),
		ownerOverride: ownerOverrideSchema,
	})
	.strict();
export type SelectedMeaning = z.infer<typeof selectedMeaningSchema>;
