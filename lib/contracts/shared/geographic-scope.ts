import { z } from 'zod';
export const geographicScopeSchema = z.enum(['UNSPECIFIED', 'GENERAL', 'REGIONAL']);
export type GeographicScope = z.infer<typeof geographicScopeSchema>;
