import { text } from '../../shared/text';
import { version } from '../../shared/version';
import { lexicalPropertiesSchema } from '../lexical-properties';
import { wordEnrichmentResultSensesComparisonsSchema } from './comparison';
import { wordEnrichmentResultSensesUsageSchema } from './usage';
import { z } from 'zod';
export const wordEnrichmentResultSensesSchema = z
	.object({
		senseKey: version,
		englishTranslations: z.array(text).min(1),
		lexicalProperties: lexicalPropertiesSchema,
		usage: z.array(wordEnrichmentResultSensesUsageSchema),
		comparisons: z.array(wordEnrichmentResultSensesComparisonsSchema),
	})
	.strict();
export type WordEnrichmentResultSenses = z.infer<typeof wordEnrichmentResultSensesSchema>;
