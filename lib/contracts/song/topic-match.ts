import { z } from 'zod';
import { count } from '../shared/count';
import { id } from '../shared/id';
export const topicMatchSchema = z.object({ passageId: id, start: count, end: count }).strict();
export type TopicMatch = z.infer<typeof topicMatchSchema>;
