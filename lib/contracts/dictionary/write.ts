import { enrichmentStageSchema } from '../shared/enrichment-stage';
import { comparisonKey } from './comparison-key';
import { enrichmentSchema } from './enrichment';
import { entryIdentitySchema } from './entry-identity';
import { formAnalysisSchema } from './form-analysis';
import { formationSchema } from './formation';
import { morphologyRevisionSchema } from './morphology-revision';
import { senseSchema } from './sense';
import { variantSchema } from './variant';
import { writtenFormSchema } from './written-form';
import { z } from 'zod';
// Full current entry snapshot, not an arbitrary patch. A transaction resolves shared forms/evidence first.
// Referenced external entries, regions and evidence must also be checked against the database.
export const dictionaryWriteSchema = z
	.object({
		identity: entryIdentitySchema,
		morphology: morphologyRevisionSchema.nullable(),
		senses: z.array(senseSchema),
		forms: z.array(writtenFormSchema),
		analyses: z.array(formAnalysisSchema),
		variants: z.array(variantSchema),
		formations: z.array(formationSchema),
		enrichment: z.array(enrichmentSchema),
	})
	.strict()
	.superRefine((v, ctx) => {
		const invalid = (message: string) => ctx.addIssue({ code: 'custom', message });
		const entryId = v.identity.id;
		const senses = new Set(v.senses.map((s) => s.id));
		const forms = new Set(v.forms.map((f) => f.id));
		const analyses = new Map(v.analyses.map((a) => [a.id, a]));
		for (const [label, rows] of Object.entries({
			senses: v.senses,
			forms: v.forms,
			analyses: v.analyses,
			variants: v.variants,
			formations: v.formations,
		})) {
			if (new Set(rows.map((r) => r.id)).size !== rows.length) invalid(`Duplicate ${label} IDs`);
		}
		if (new Set(v.forms.map((f) => comparisonKey(f.spelling))).size !== v.forms.length)
			invalid('Duplicate written form keys');
		if (new Set(v.senses.map((s) => s.displayOrder)).size !== v.senses.length)
			invalid('Duplicate sense display order');
		if (v.morphology && v.morphology.entryId !== entryId)
			invalid('Morphology belongs to another entry');
		if ((v.morphology?.importedAnalysisCount ?? 0) !== v.analyses.length)
			invalid('Imported analysis count mismatch');
		if (v.morphology?.coverage === 'UNSUPPORTED' && v.analyses.length)
			invalid('Unsupported morphology cannot claim imported analyses');
		if (v.morphology?.coverage === 'COMPLETE_FOR_SOURCE' && !v.analyses.length)
			invalid('Complete morphology requires supported analyses');
		const rows = [...v.senses, ...v.analyses, ...v.variants, ...v.formations];
		if (rows.some((r) => r.entryId !== entryId)) invalid('Child belongs to another entry');
		for (const a of v.analyses) {
			if (!forms.has(a.formId) || a.revisionId !== v.morphology?.id)
				invalid('Unknown form or mismatched revision');
			if (a.grammar.partOfSpeech !== v.identity.partOfSpeech)
				invalid('Analysis POS differs from entry identity');
		}
		for (const r of [...v.variants, ...v.formations]) {
			if (!forms.has(r.formId) || r.senseIds.some((s) => !senses.has(s)))
				invalid('Unknown form or foreign sense');
		}
		for (const r of v.variants) {
			const target = r.targetAnalysisId
				? analyses.get(r.targetAnalysisId)
				: v.formations.find((f) => f.id === r.targetFormationId);
			if (!target) invalid('Variant target is absent');
			if (target?.formId === r.formId) invalid('Variant cannot point to itself');
			if (target && 'state' in target && r.state === 'ACCEPTED' && target.state !== 'ACCEPTED')
				invalid('Accepted variant requires an accepted formation target');
		}
		if (v.formations.some((f) => f.grammar.partOfSpeech !== v.identity.partOfSpeech))
			invalid('A POS-changing derivation needs a separate entry');
		if (
			v.senses.some(
				(s) =>
					v.identity.partOfSpeech !== 'VERB' &&
					s.lexicalProperties.verbClass.state !== 'NOT_APPLICABLE',
			)
		) {
			invalid('Nonverb senses have no verb class');
		}
		const stages = new Map(v.enrichment.map((e) => [e.stage, e]));
		if (stages.size !== v.enrichment.length || stages.size !== enrichmentStageSchema.options.length)
			invalid('Each enrichment stage needs exactly one status');
		if (stages.get('MEANINGS')?.state === 'COMPLETE' && !v.senses.length)
			invalid('Complete meanings require at least one sense');
		if (
			stages.get('MORPHOLOGY')?.state === 'COMPLETE' &&
			v.morphology?.coverage !== 'COMPLETE_FOR_SOURCE'
		)
			invalid('Incomplete morphology cannot claim COMPLETE');
		if (
			stages.get('USAGE')?.state === 'COMPLETE' &&
			v.senses.some((s) => !s.usage.length || s.usage.some((u) => u.slang === 'UNKNOWN'))
		) {
			invalid('Complete usage requires a slang assessment per sense');
		}
		// Zero comparisons is legitimate after analysis; lack of a plausible English pair is not a false-friend NO.
		if (
			stages.get('ENGLISH_COMPARISONS')?.state === 'COMPLETE' &&
			v.senses.some((s) =>
				s.comparisons.some((c) => c.cognate === 'UNKNOWN' || c.falseFriend === 'UNKNOWN'),
			)
		) {
			invalid('Unresolved comparison cannot claim COMPLETE');
		}
	});
export type DictionaryWrite = z.infer<typeof dictionaryWriteSchema>;
