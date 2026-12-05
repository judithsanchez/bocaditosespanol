import { id } from '../../shared/id';
import { text } from '../../shared/text';
import { uniqueIds } from '../../shared/unique-ids';
import { z } from 'zod';
export const dictionaryResponseVariantsSchema = z
	.object({
		id,
		formId: id,
		spelling: text,
		targetAnalysisId: id.nullable(),
		targetFormationId: id.nullable(),
		senseIds: uniqueIds,
	})
	.strict();
export type DictionaryResponseVariants = z.infer<typeof dictionaryResponseVariantsSchema>;
