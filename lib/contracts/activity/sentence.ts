import { id } from '../shared/id';
import { z } from 'zod';
export const sentenceSchema = z.object({ sentenceId: id, content: z.string().min(1) }).strict();
export type Sentence = z.infer<typeof sentenceSchema>;
