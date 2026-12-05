import { lessonPreparationResultSchema } from '../activity/lesson-preparation-result';
import { lessonPreparationRequestSchema } from './lesson-preparation-request';
import { matchesTopics } from './matches-topics';
// READY does not promise every word or optional enrichment is available.
// A no-match result is explicit; this contract does not choose a fallback UI.
export function validatePreparedLesson(requestInput: unknown, resultInput: unknown) {
	const request = lessonPreparationRequestSchema.parse(requestInput);
	const result = lessonPreparationResultSchema.parse(resultInput);
	const songId = result.state === 'READY' ? result.activity.songId : result.songId;
	if (request.requestId !== result.requestId || request.songId !== songId)
		throw new Error('Lesson request mismatch');
	if (
		result.state === 'READY' &&
		request.focus &&
		!matchesTopics(request.focus, new Set(result.matchedTopicCodes))
	) {
		throw new Error('Prepared excerpts do not satisfy the requested focus');
	}
	return result;
}
