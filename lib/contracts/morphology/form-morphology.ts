import { count } from '../shared/count';
import { lexicalKey } from '../shared/lexical-key';
import { formMorphologyStateSchema } from './form-morphology-state';
import { lemmaKey } from './lemma-key';
import { nonempty } from './nonempty';
import { strings } from './strings';
import { toolResultSchema } from './tool-result';
import { z } from 'zod';
export const formMorphologySchema = z
	.object({
		form: nonempty,
		surfaces: strings,
		occurrenceIds: strings,
		eligibleOccurrenceIds: strings,
		state: formMorphologyStateSchema,
		sources: z.array(toolResultSchema),
		candidateCount: count,
		lemmas: strings,
		lemmaKeys: strings,
	})
	.strict()
	.superRefine((v, ctx) => {
		const invalid = (message: string) => ctx.addIssue({ code: 'custom', message });
		const analyses = v.sources.flatMap((s) => s.analyses);
		const keys = new Set(
			analyses.flatMap((a) =>
				a.components.map((c) => lemmaKey({ lemma: c.lemma, partOfSpeech: c.grammar.partOfSpeech })),
			),
		);
		const lemmas = new Set(analyses.flatMap((a) => a.components.map((c) => c.lemma)));
		const candidates = new Set(
			analyses.map((a) =>
				JSON.stringify(a.components.map((c) => ({ lemma: c.lemma, grammar: c.grammar }))),
			),
		);
		if (
			!v.occurrenceIds.length ||
			!v.surfaces.length ||
			v.surfaces.some((s) => lexicalKey(s) !== v.form)
		)
			invalid('Form identity mismatch');
		if (v.eligibleOccurrenceIds.some((id) => !v.occurrenceIds.includes(id)))
			invalid('Foreign eligible occurrence');
		if (
			v.candidateCount !== candidates.size ||
			v.lemmaKeys.length !== keys.size ||
			v.lemmaKeys.some((k) => !keys.has(k)) ||
			v.lemmas.length !== lemmas.size ||
			v.lemmas.some((l) => !lemmas.has(l))
		)
			invalid('Candidate summary mismatch');
		if (new Set(v.sources.map((s) => s.tool)).size !== v.sources.length)
			invalid('Duplicate tool results');
		if (v.state === 'DISPLAY_ONLY' || v.state === 'REVIEW_MARKED_FORM') {
			if (
				v.sources.length ||
				(v.state === 'DISPLAY_ONLY') !== (v.eligibleOccurrenceIds.length === 0)
			)
				invalid('Skipped form was analyzed');
		} else {
			const expected = candidates.size
				? 'ANALYZED'
				: v.sources.some((s) => s.state === 'FAILED')
					? 'FAILED'
					: v.sources.some((s) => s.state === 'UNSUPPORTED')
						? 'UNSUPPORTED'
						: 'UNKNOWN';
			if (!v.eligibleOccurrenceIds.length || !v.sources.length || v.state !== expected)
				invalid('Observed state mismatch');
		}
	});
export type FormMorphology = z.infer<typeof formMorphologySchema>;
