import { z } from 'zod';
export const geographySchema = z.enum(['global', 'us', 'other']).nullable();
export type Geography = z.infer<typeof geographySchema>;
