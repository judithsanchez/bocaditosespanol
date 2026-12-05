import { z } from 'zod';
import { labels } from './labels';
import { rawReference } from './reference';
import { text } from './text';
export const rawSense = z.object({
	glosses: labels,
	tags: labels,
	raw_tags: labels,
	topics: labels,
	senseid: z.union([text, z.array(text)]).optional(),
	form_of: z.array(rawReference).max(100).default([]),
	alt_of: z.array(rawReference).max(100).default([]),
});
export type RawSense = z.infer<typeof rawSense>;
