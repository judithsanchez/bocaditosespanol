import { id } from '../../shared/id';
import { text } from '../../shared/text';
import { lexicalPropertiesSchema } from '../lexical-properties';
import { publicSenseComparisonsSchema } from './comparison';
import { publicSenseUsageSchema } from './usage';
import { z } from 'zod';
export const publicSenseSchema = z
	.object({
		id,
		englishTranslations: z.array(text).min(1),
		lexicalProperties: lexicalPropertiesSchema,
		usage: z.array(publicSenseUsageSchema),
		comparisons: z.array(publicSenseComparisonsSchema),
	})
	.strict();
export type PublicSense = z.infer<typeof publicSenseSchema>;
