import { z } from 'zod';
import { integer } from '../../../ai/integer';
import { tierSchema } from '../../../ai/tier';
import { speedSchema } from '../../../ai/speed';
import { anthropicCacheCreationSchema } from './cache-creation';
import { anthropicServerToolUseSchema } from './server-tool-use';

// Consumed accounting fields only. Unknown response fields are stripped.
// Optional cache metadata is unknown, not a fabricated cache duration or price.
export const anthropicUsageSchema = z.object({
	input_tokens: integer,
	output_tokens: integer,
	cache_read_input_tokens: integer.nullish(),
	cache_creation_input_tokens: integer.nullish(),
	cache_creation: anthropicCacheCreationSchema.nullish(),
	server_tool_use: anthropicServerToolUseSchema.nullish(),
	service_tier: tierSchema.optional(),
	speed: speedSchema.optional(),
	inference_geo: z.string().nullish(),
});
export type AnthropicUsage = z.infer<typeof anthropicUsageSchema>;
