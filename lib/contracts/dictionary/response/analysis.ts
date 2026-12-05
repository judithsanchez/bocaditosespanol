import { grammarSchema } from '../../grammar/grammar';
import { id } from '../../shared/id';
import { uniqueIds } from '../../shared/unique-ids';
import { z } from 'zod';
export const dictionaryResponseFormsAnalysesSchema = z
	.object({ id, grammar: grammarSchema, varietyIds: uniqueIds })
	.strict();
export type DictionaryResponseFormsAnalyses = z.infer<typeof dictionaryResponseFormsAnalysesSchema>;
