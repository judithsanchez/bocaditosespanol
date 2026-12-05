import { z } from 'zod';
export const sourceKindSchema = z.enum(['PROGRAMMATIC', 'AI', 'OWNER']);
export type SourceKind = z.infer<typeof sourceKindSchema>;
