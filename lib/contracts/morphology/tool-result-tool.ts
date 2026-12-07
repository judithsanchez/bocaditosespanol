import { z } from 'zod';
export const toolResultToolSchema = z.enum(['APERTIUM', 'UNIMORPH']);
export type ToolResultTool = z.infer<typeof toolResultToolSchema>;
