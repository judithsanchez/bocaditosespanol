import { catalogueFilterSchema } from './catalogue-filter';
import { z } from 'zod';
export function matchesTopics(
	filter: z.infer<typeof catalogueFilterSchema>,
	supported: Set<string>,
): boolean {
	return filter.match === 'ALL'
		? filter.topicCodes.every((code) => supported.has(code))
		: filter.topicCodes.some((code) => supported.has(code));
}
