import { id } from '../shared/id';
import { uniqueIds } from '../shared/unique-ids';
import { wordResolutionStateSchema } from './word-resolution-state';
import { z } from 'zod';
// Application-reconciled lexical bindings, NOT provider proposals or contextual choices.
// The adapter must establish each occurrence→entry relationship from accepted lexical
// evidence, including original spelling/variants. IDs alone do not prove that relationship.
export const wordResolutionSchema = z
	.object({
		occurrenceId: id,
		state: wordResolutionStateSchema,
		entryIds: uniqueIds,
	})
	.strict()
	.refine(
		(v) => (v.state === 'SUPPORTED') === v.entryIds.length > 0,
		'Only supported lexical resolution carries accepted entry IDs',
	);
export type WordResolution = z.infer<typeof wordResolutionSchema>;
