import { id } from '../shared/id';
import { canonicalSpellingSchema } from '../shared/canonical-spelling';
import { z } from 'zod';
export const writtenFormSchema = z
	.object({ id, language: z.literal('es'), spelling: canonicalSpellingSchema })
	.strict();
export type WrittenForm = z.infer<typeof writtenFormSchema>;
