import { songResponseSchema, type SongResponse } from '../../lib/contracts/song/song-response';
import {
	activityResponseSchema,
	type ActivityResponse,
} from '../../lib/contracts/activity/response';
import songs from './mock-songs.json';
import activities from './mock-activities.json';

// Replace these two loaders with endpoint requests when those endpoints are ready.
// Unknown is deliberate: every source, including mocks, crosses the same Zod boundary.
const loaders = {
	listSongs: async (): Promise<unknown> => songs,
	getActivity: async (songId: SongResponse['id']): Promise<unknown> =>
		activities.find((activity) => activity.songId === songId),
};

export const songSource = {
	async listSongs(): Promise<SongResponse[]> {
		const result = songResponseSchema.array().parse(await loaders.listSongs());
		if (new Set(result.map((song) => song.id)).size !== result.length)
			throw new Error('Duplicate catalogue song IDs');
		return result;
	},
	async getActivity(songId: SongResponse['id']): Promise<ActivityResponse> {
		const result = activityResponseSchema.parse(await loaders.getActivity(songId));
		if (result.songId !== songId) throw new Error('Activity belongs to a different song');
		return result;
	},
};
