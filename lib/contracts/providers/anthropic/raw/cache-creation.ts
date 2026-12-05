import { z } from 'zod';
import { integer } from '../../../ai/integer';

export const anthropicCacheCreationSchema = z.object({
	ephemeral_5m_input_tokens: integer.nullish(),
	ephemeral_1h_input_tokens: integer.nullish(),
});
export type AnthropicCacheCreation = z.infer<typeof anthropicCacheCreationSchema>;
