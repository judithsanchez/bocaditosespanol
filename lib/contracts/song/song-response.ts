import { id } from '../shared/id';
import { text } from '../shared/text';
import { grammarSummarySchema } from './grammar-summary';
import { songResponseArtistsSchema } from './response-artist';
import { songResponseVocabularySchema } from './response-vocabulary';
import { z } from 'zod';
// Null means no supported topic results. Partial availability exposes only READY topics.
// The dictionary response can resolve the selected sense IDs separately.
export const songResponseSchema = z
	.object({
		id,
		// Optional: songs without a video open as text-only.
		youtubeVideoId: text.nullable(),
		title: text,
		artists: z.array(songResponseArtistsSchema).min(1),
		vocabulary: z.array(songResponseVocabularySchema),
		grammar: grammarSummarySchema.nullable(),
	})
	.strict();
export type SongResponse = z.infer<typeof songResponseSchema>;
