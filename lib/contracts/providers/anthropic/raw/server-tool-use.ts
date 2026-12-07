import { z } from 'zod';
import { integer } from '../../../ai/integer';

// Count every reported service counter, including future tool names, before pricing.
export const anthropicServerToolUseSchema = z.record(integer);
export type AnthropicServerToolUse = z.infer<typeof anthropicServerToolUseSchema>;
