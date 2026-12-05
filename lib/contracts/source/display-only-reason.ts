import { z } from 'zod';
export const displayOnlyReasonSchema = z.enum(['FOREIGN_LANGUAGE', 'VOCALIZATION']);
export type DisplayOnlyReason = z.infer<typeof displayOnlyReasonSchema>;
