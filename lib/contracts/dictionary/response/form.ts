import { id } from '../../shared/id';
import { text } from '../../shared/text';
import { dictionaryResponseFormsAnalysesSchema } from './analysis';
import { z } from 'zod';
export const dictionaryResponseFormsSchema = z
	.object({ formId: id, spelling: text, analyses: z.array(dictionaryResponseFormsAnalysesSchema) })
	.strict();
export type DictionaryResponseForms = z.infer<typeof dictionaryResponseFormsSchema>;
