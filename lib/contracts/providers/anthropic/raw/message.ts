import { z } from 'zod';
import { anthropicContentBlockSchema } from './content-block';
import { modelId } from '../../../ai/model-id';

// Envelope projection used by the tracked client, not a full Messages API schema.
export const anthropicMessageSchema = z.object({
	model: modelId,
	content: z.array(anthropicContentBlockSchema),
});
export type AnthropicMessage = z.infer<typeof anthropicMessageSchema>;
