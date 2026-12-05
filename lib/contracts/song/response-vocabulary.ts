import { id } from '../shared/id';
import { text } from '../shared/text';
import { uniqueIds } from '../shared/unique-ids';
import { z } from 'zod';
export const songResponseVocabularySchema = z
	.object({
		entryId: id,
		lemma: text,
		senseIds: uniqueIds,
	})
	.strict();
export type SongResponseVocabulary = z.infer<typeof songResponseVocabularySchema>;
