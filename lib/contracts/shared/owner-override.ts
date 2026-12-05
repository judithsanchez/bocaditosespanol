import { z } from 'zod';
export const ownerOverrideSchema = z.enum(['INHERIT', 'INCLUDE', 'EXCLUDE']);
export type OwnerOverride = z.infer<typeof ownerOverrideSchema>;
