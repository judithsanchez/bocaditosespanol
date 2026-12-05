import { morphologyTagIssueSchema } from './tag-issue';
import { formMorphologySchema } from './form-morphology';
import { lemmaParadigmSchema } from './lemma-paradigm';
import { morphologyReportProvenanceSchema } from './provenance';
import { morphologyReportRequestsSchema } from './request';
import { morphologyReportSummarySchema } from './summary';
import { z } from 'zod';
export const morphologyReportSchema = z
	.object({
		forms: z.array(formMorphologySchema),
		mappingIssues: z.array(morphologyTagIssueSchema).default([]),
		paradigms: z.array(lemmaParadigmSchema),
		summary: morphologyReportSummarySchema,
		provenance: morphologyReportProvenanceSchema,
		requests: morphologyReportRequestsSchema,
	})
	.strict()
	.superRefine((v, ctx) => {
		const invalid = (message: string) => ctx.addIssue({ code: 'custom', message });
		const keys = new Set(v.forms.flatMap((f) => f.lemmaKeys));
		if (new Set(v.forms.map((f) => f.form)).size !== v.forms.length)
			invalid('Duplicate observed forms');
		if (
			new Set(v.paradigms.map((p) => p.key)).size !== v.paradigms.length ||
			keys.size !== v.paradigms.length ||
			v.paradigms.some((p) => !keys.has(p.key))
		)
			invalid('Paradigm coverage mismatch');
		const occurrences = v.forms.flatMap((f) => f.occurrenceIds);
		if (new Set(occurrences).size !== occurrences.length) invalid('Duplicate occurrences');
		for (const [state, total] of Object.entries(v.summary))
			if (v.forms.filter((f) => f.state === state).length !== total)
				invalid('Report summary mismatch');
	});
export type MorphologyReport = z.infer<typeof morphologyReportSchema>;
