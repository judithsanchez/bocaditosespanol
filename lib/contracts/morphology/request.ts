import { count } from '../shared/count';
import { z } from 'zod';
export const morphologyReportRequestsSchema = z
	.object({
		apertiumBatches: count,
		unimorphScans: count,
		reusedForms: count,
		reusedLemmas: count,
		fallbackForms: count,
	})
	.strict();
export type MorphologyReportRequests = z.infer<typeof morphologyReportRequestsSchema>;
