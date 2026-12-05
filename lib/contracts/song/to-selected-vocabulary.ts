import { isSelected } from '../shared/is-selected';
import { ownerOverrideSchema } from '../shared/owner-override';
import { SongResponse } from './song-response';
import { storedWordSelectionSchema } from './stored-word-selection';
import { z } from 'zod';
export function toSelectedVocabulary(input: unknown): SongResponse['vocabulary'] {
	const rows = z.array(storedWordSelectionSchema).parse(input);
	if (new Set(rows.map((r) => r.entryId)).size !== rows.length)
		throw new Error('Duplicate word links');
	const selected = (r: {
		automaticSelected: boolean;
		ownerOverride: z.infer<typeof ownerOverrideSchema>;
	}) => isSelected({ automaticSelected: r.automaticSelected, ownerOverride: r.ownerOverride });
	return rows.filter(selected).map((row) => ({
		entryId: row.entryId,
		lemma: row.lemma,
		senseIds: row.meanings.filter(selected).map((s) => s.senseId),
	}));
}
