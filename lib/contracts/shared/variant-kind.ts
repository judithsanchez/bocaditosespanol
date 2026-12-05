import { z } from 'zod';
export const variantKindSchema = z.enum(['ORTHOGRAPHIC', 'PHONETIC_ELISION']);
export type VariantKind = z.infer<typeof variantKindSchema>;
