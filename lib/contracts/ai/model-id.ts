import { z } from 'zod';
export const modelId = z.string().regex(/^claude-[a-z0-9.-]{1,80}$/);
export type ModelId = z.infer<typeof modelId>;
