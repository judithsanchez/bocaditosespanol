import { z } from 'zod';
import { labels } from './labels';
import { text } from './text';
export const rawForm = z.object({ form: text, tags: labels, raw_tags: labels });
export type RawForm = z.infer<typeof rawForm>;
