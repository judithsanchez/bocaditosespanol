import { z } from 'zod';

// Accounting needs only the discriminator to detect service-tool use.
// Task-specific output content is validated by the caller, never logged here.
export const anthropicContentBlockSchema = z.object({ type: z.string().min(1) });
export type AnthropicContentBlock = z.infer<typeof anthropicContentBlockSchema>;
