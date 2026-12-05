import { z } from 'zod';
export const toolResultStateSchema = z.enum(['ANALYZED', 'UNKNOWN', 'UNSUPPORTED', 'FAILED']);
export type ToolResultState = z.infer<typeof toolResultStateSchema>;
