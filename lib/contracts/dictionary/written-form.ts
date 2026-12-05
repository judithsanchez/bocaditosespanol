import { id } from '../shared/id';
import { text } from '../shared/text';
import { z } from 'zod';
export const writtenFormSchema = z
	.object({ id, language: z.literal('es'), spelling: text })
	.strict();
export type WrittenForm = z.infer<typeof writtenFormSchema>;
