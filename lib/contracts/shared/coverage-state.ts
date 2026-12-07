import { z } from 'zod';
export const coverageStateSchema = z.enum([
	'COMPLETE_FOR_SOURCE',
	'PARTIAL',
	'UNSUPPORTED',
	'UNKNOWN',
]);
export type CoverageState = z.infer<typeof coverageStateSchema>;
