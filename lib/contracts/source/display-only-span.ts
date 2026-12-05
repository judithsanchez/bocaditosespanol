import { z } from 'zod';
import { displayOnlyReasonSchema } from './display-only-reason';
import { rangeSchema } from './range';
export const displayOnlySpanSchema = rangeSchema.extend({ reason: displayOnlyReasonSchema });
export type DisplayOnlySpan = z.infer<typeof displayOnlySpanSchema>;
