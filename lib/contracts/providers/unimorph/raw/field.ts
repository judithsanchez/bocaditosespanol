import { z } from 'zod';

// Check for non-whitespace without trimming the source spelling or native tags.
export const unimorphFieldSchema = z.string().regex(/\S/u);
export type UnimorphField = z.infer<typeof unimorphFieldSchema>;
