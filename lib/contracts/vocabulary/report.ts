import { englishProxyReportSchema } from './english-proxy-report';
import { z } from 'zod';
import { vocabularyEvidenceSchema } from './evidence';

export const vocabularyReportSchema = z
	.object({
		source: z.literal('ELELEX'),
		language: z.literal('es'),
		method: z.literal('SPANISH_LEARNING_MATERIAL_FREQUENCY'),
		adapterVersion: z.literal('elelex-v1'),
		sourceUrl: z.string().url(),
		sha256: z.string().regex(/^[a-f0-9]{64}$/),
		license: z.literal('CC-BY-NC-SA-4.0'),
		licenseUrl: z.string().url(),
		state: z.enum(['AVAILABLE', 'UNAVAILABLE']),
		reason: z
			.enum(['NOT_INSTALLED', 'CHECKSUM_MISMATCH', 'INVALID_DATASET', 'READ_FAILED'])
			.nullable(),
		evaluatedAt: z.string().datetime(),
		diagnostics: z
			.object({
				rows: z.number().int().nonnegative(),
				invalidRows: z.number().int().nonnegative(),
				unmappedTags: z.array(
					z.object({ tag: z.string(), rows: z.number().int().positive() }).strict(),
				),
			})
			.strict(),
		entries: z.array(vocabularyEvidenceSchema),
		englishFallback: englishProxyReportSchema.optional(),
	})
	.strict()
	.superRefine((v, ctx) => {
		if (v.englishFallback) {
			const missing = new Set(
				v.entries
					.filter((e) => e.state === 'NOT_FOUND')
					.map((e) => JSON.stringify([e.lemma, e.partOfSpeech])),
			);
			const returned = v.englishFallback.entries.map((e) =>
				JSON.stringify([e.lemma, e.partOfSpeech]),
			);
			if (
				returned.length !== missing.size ||
				new Set(returned).size !== missing.size ||
				returned.some((k) => !missing.has(k))
			)
				ctx.addIssue({
					code: 'custom',
					message: 'English fallback must cover exactly the Spanish misses',
				});
		}
		if ((v.state === 'AVAILABLE') !== (v.reason === null))
			ctx.addIssue({ code: 'custom', message: 'Source availability mismatch' });
		if (v.entries.some((e) => (e.state === 'SOURCE_UNAVAILABLE') !== (v.state === 'UNAVAILABLE')))
			ctx.addIssue({ code: 'custom', message: 'Entry availability mismatch' });
		if (
			new Set(v.entries.map((e) => JSON.stringify([e.lemma, e.partOfSpeech]))).size !==
			v.entries.length
		)
			ctx.addIssue({ code: 'custom', message: 'Duplicate lemma/POS' });
	});
export type VocabularyReport = z.infer<typeof vocabularyReportSchema>;
