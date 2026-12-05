import { id } from '../shared/id';
import { ownerOverrideSchema } from '../shared/owner-override';
import { z } from 'zod';
export const ownerSenseAdjustmentSchema = z
	.object({
		songId: id,
		entryId: id,
		senseId: id,
		ownerOverride: ownerOverrideSchema,
	})
	.strict();
export type OwnerSenseAdjustment = z.infer<typeof ownerSenseAdjustmentSchema>;
