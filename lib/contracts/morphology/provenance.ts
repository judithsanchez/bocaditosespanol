import { version } from '../shared/version';
import { nonempty } from './nonempty';
import { z } from 'zod';
export const morphologyReportProvenanceSchema = z
	.object({
		apertium: nonempty,
		unimorph: nonempty,
		mappingVersion: version,
		analyzedAt: z.string().datetime(),
	})
	.strict();
export type MorphologyReportProvenance = z.infer<typeof morphologyReportProvenanceSchema>;
