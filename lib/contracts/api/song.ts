import { searchTextSchema } from './search-text';
import { storedWordSelectionSchema } from '../song/stored-word-selection';
import { z } from 'zod';
import { pageQuerySchema, pageSchema } from './pagination';
import { songResponseSchema } from '../song/song-response';
import { grammarTopicCodeSchema } from '../song/grammar-topic-code';
import { songResponseArtistsSchema } from '../song/response-artist';
import { levelBandSchema } from '../song/level-band';
export const songListQuerySchema = pageQuerySchema
	.extend({
		q: searchTextSchema.optional(),
		topic: grammarTopicCodeSchema.optional(),
		artistId: z.string().uuid().optional(),
	})
	.strict();
export const songCardSchema = songResponseSchema
	.pick({
		id: true,
		title: true,
		youtubeVideoId: true,
		artists: true,
	})
	.extend({ level: levelBandSchema.nullable() });
// `dataVersion` changes whenever the learner sync publishes different data; null before the first.
export const songPageSchema = pageSchema(songCardSchema).extend({
	dataVersion: z.string().nullable(),
});
export const adminSongSchema = z
	.object({
		id: z.string().uuid(),
		title: z.string(),
		youtubeVideoId: z.string().nullable(),
		lrclibRecordId: z.number().int().nullable(),
		artists: z.array(songResponseArtistsSchema),
		level: levelBandSchema.nullable(),
		createdAt: z.string().datetime(),
		updatedAt: z.string().datetime(),
		catalogueReady: z.boolean(),
		sourceRevisionCount: z.number().int().nonnegative(),
	})
	.strict();
export const adminSongPageSchema = pageSchema(adminSongSchema);
export type AdminSong = z.infer<typeof adminSongSchema>;
export type SongListQuery = z.infer<typeof songListQuerySchema>;

export const songDetailSchema = songResponseSchema.omit({ vocabulary: true });
export const vocabularyPageSchema = pageSchema(songResponseSchema.shape.vocabulary.element);

export const artistPageSchema = pageSchema(songResponseArtistsSchema);

export const adminVocabularyPageSchema = pageSchema(storedWordSelectionSchema);
