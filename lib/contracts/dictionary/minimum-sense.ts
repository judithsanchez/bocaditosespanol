import { id } from '../shared/id';
import { text } from '../shared/text';
import { z } from 'zod';
export const dictionaryMinimumSensesSchema = z
	.object({
		senseId: id,
		englishTranslations: z.array(text).min(1),
	})
	.strict();
export type DictionaryMinimumSenses = z.infer<typeof dictionaryMinimumSensesSchema>;
