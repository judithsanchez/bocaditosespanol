import { count } from '../shared/count';
import { id } from '../shared/id';
import { text } from '../shared/text';
import { comparisonKey } from './comparison-key';
import { englishComparisonSchema } from './english-comparison';
import { evidenceIds } from './evidence-ids';
import { lexicalPropertiesSchema } from './lexical-properties';
import { usageSchema } from './usage';
import { z } from 'zod';
export const senseSchema = z
	.object({
		id,
		entryId: id,
		displayOrder: count,
		state: z.enum(['CANDIDATE', 'ACCEPTED', 'REJECTED']).default('ACCEPTED'),
		meaningKind: z.enum(['SOURCE_GLOSS', 'AI_PROPOSAL', 'TRANSLATION']).default('SOURCE_GLOSS'),
		lexicalProperties: lexicalPropertiesSchema,
		englishTranslations: z
			.array(text)
			.min(1)
			.refine((xs) => new Set(xs.map(comparisonKey)).size === xs.length, 'Duplicate translations'),
		usage: z.array(usageSchema),
		comparisons: z.array(englishComparisonSchema),
		evidenceIds,
	})
	.strict();
export type Sense = z.infer<typeof senseSchema>;
