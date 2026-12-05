import { z } from 'zod';
export const referenceKindSchema = z.enum(['FORM_OF', 'ALT_OF']);
export type ReferenceKind = z.infer<typeof referenceKindSchema>;
