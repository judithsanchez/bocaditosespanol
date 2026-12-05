import { id } from '../shared/id';
import { ownerOverrideSchema } from '../shared/owner-override';
import { text } from '../shared/text';
import { selectedMeaningSchema } from './selected-meaning';
import { z } from 'zod';
export const storedWordSelectionSchema = z
	.object({
		entryId: id,
		lemma: text,
		automaticSelected: z.boolean(),
		ownerOverride: ownerOverrideSchema,
		meanings: z
			.array(selectedMeaningSchema)
			.refine((xs) => new Set(xs.map((x) => x.senseId)).size === xs.length, 'Duplicate meanings'),
	})
	.strict();
export type StoredWordSelection = z.infer<typeof storedWordSelectionSchema>;
