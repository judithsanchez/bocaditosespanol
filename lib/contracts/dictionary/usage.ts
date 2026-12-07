import { assessmentSchema } from '../shared/assessment';
import { geographicScopeSchema } from '../shared/geographic-scope';
import { id } from '../shared/id';
import { registerCodeSchema } from '../shared/register-code';
import { uniqueIds } from '../shared/unique-ids';
import { evidenceIds } from './evidence-ids';
import { z } from 'zod';
export const usageSchema = z
	.object({
		id,
		geographicScope: geographicScopeSchema,
		regionIds: uniqueIds,
		registers: z
			.array(registerCodeSchema)
			.refine((xs) => new Set(xs).size === xs.length, 'Duplicate registers'),
		slang: assessmentSchema,
		evidenceIds,
	})
	.strict()
	.superRefine((v, ctx) => {
		if ((v.geographicScope === 'REGIONAL') !== v.regionIds.length > 0) {
			ctx.addIssue({ code: 'custom', message: 'Only regional claims require one or more regions' });
		}
		if (v.registers.includes('SLANG') && v.slang !== 'YES') {
			ctx.addIssue({
				code: 'custom',
				message: 'SLANG register requires an affirmative slang assessment',
			});
		}
	});
export type Usage = z.infer<typeof usageSchema>;
