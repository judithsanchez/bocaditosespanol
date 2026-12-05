import { assessmentSchema } from '../../shared/assessment';
import { geographicScopeSchema } from '../../shared/geographic-scope';
import { registerCodeSchema } from '../../shared/register-code';
import { version } from '../../shared/version';
import { z } from 'zod';
export const wordEnrichmentResultSensesUsageSchema = z
	.object({
		geographicScope: geographicScopeSchema,
		regionCodes: z.array(version),
		registers: z.array(registerCodeSchema),
		slang: assessmentSchema,
	})
	.strict();
export type WordEnrichmentResultSensesUsage = z.infer<typeof wordEnrichmentResultSensesUsageSchema>;
