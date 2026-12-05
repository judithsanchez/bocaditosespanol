import { assessmentSchema } from '../../shared/assessment';
import { geographicScopeSchema } from '../../shared/geographic-scope';
import { registerCodeSchema } from '../../shared/register-code';
import { regionSchema } from '../region';
import { z } from 'zod';
export const publicSenseUsageSchema = z
	.object({
		geographicScope: geographicScopeSchema,
		regions: z.array(regionSchema),
		registers: z.array(registerCodeSchema),
		slang: assessmentSchema,
	})
	.strict();
export type PublicSenseUsage = z.infer<typeof publicSenseUsageSchema>;
