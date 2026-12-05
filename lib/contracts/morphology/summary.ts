import { count } from '../shared/count';
import { z } from 'zod';
export const morphologyReportSummarySchema = z
	.object({
		ANALYZED: count,
		UNKNOWN: count,
		UNSUPPORTED: count,
		FAILED: count,
		REVIEW_MARKED_FORM: count,
		DISPLAY_ONLY: count,
	})
	.strict();
export type MorphologyReportSummary = z.infer<typeof morphologyReportSummarySchema>;
