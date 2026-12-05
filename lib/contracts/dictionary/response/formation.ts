import { grammarSchema } from '../../grammar/grammar';
import { id } from '../../shared/id';
import { text } from '../../shared/text';
import { uniqueIds } from '../../shared/unique-ids';
import { z } from 'zod';
export const dictionaryResponseFormationsSchema = z
	.object({ id, formId: id, spelling: text, grammar: grammarSchema, senseIds: uniqueIds })
	.strict();
export type DictionaryResponseFormations = z.infer<typeof dictionaryResponseFormationsSchema>;
