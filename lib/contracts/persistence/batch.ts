import { z } from 'zod';
import { dictionaryWriteSchema } from '../dictionary/write';
import { sourceEvidenceSchema } from '../dictionary/source-evidence';
import { recoveryProposalSchema } from './recovery-proposal';
export const dictionaryBatchSchema = z
	.object({
		entries: z.array(dictionaryWriteSchema),
		evidence: z.array(sourceEvidenceSchema),
		proposals: z.array(recoveryProposalSchema),
	})
	.strict()
	.superRefine((v, ctx) => {
		for (const entry of v.entries) {
			if (
				entry.variants.length ||
				entry.formations.length ||
				entry.senses.some((s) => s.usage.length || s.comparisons.length) ||
				entry.analyses.some((a) => a.varietyIds.length)
			)
				ctx.addIssue({
					code: 'custom',
					message:
						'This importer requires the supported lexical projection; unsupported nested writes must not be silently discarded',
				});
		}
		const ids = new Set(v.evidence.map((e) => e.id));
		if (
			ids.size !== v.evidence.length ||
			new Set(v.entries.map((e) => e.identity.id)).size !== v.entries.length
		)
			ctx.addIssue({ code: 'custom', message: 'Duplicate persisted identity' });
		for (const entry of v.entries)
			for (const row of [
				...entry.senses,
				...entry.analyses,
				...entry.variants,
				...entry.formations,
				...entry.enrichment,
				...(entry.morphology ? [entry.morphology] : []),
			])
				if (row.evidenceIds.some((id) => !ids.has(id)))
					ctx.addIssue({ code: 'custom', message: 'Missing source evidence' });
	});
export type DictionaryBatch = z.infer<typeof dictionaryBatchSchema>;
