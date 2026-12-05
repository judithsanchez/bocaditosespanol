import { ownerOverrideSchema } from './owner-override';
import { z } from 'zod';
export const selectionSchema = z
	.object({ automaticSelected: z.boolean(), ownerOverride: ownerOverrideSchema })
	.strict();
export type Selection = z.infer<typeof selectionSchema>;
