import { z } from 'zod';
import { text } from './text';
export const rawReference = z.object({ word: text, extra: text.optional() });
export type RawReference = z.infer<typeof rawReference>;
