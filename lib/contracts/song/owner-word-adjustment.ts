import { id } from '../shared/id';
import { ownerOverrideSchema } from '../shared/owner-override';
import { z } from 'zod';
// Owner and automatic writes are separate operations. Neither accepts the other's field.
export const ownerWordAdjustmentSchema = z
	.object({
		songId: id,
		entryId: id,
		ownerOverride: ownerOverrideSchema,
	})
	.strict();
export type OwnerWordAdjustment = z.infer<typeof ownerWordAdjustmentSchema>;
