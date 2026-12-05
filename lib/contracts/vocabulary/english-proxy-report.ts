import { z } from 'zod';
import { englishProxyEntrySchema } from './english-proxy-entry';
export const englishProxyReportSchema = z
	.object({
		source: z.literal('EFLLEX'),
		language: z.literal('en'),
		method: z.literal('ENGLISH_PROXY_CANDIDATES'),
		adapterVersion: z.literal('efllex-v1'),
		sourceUrl: z.string().url(),
		sha256: z.string().regex(/^[a-f0-9]{64}$/),
		license: z.literal('CC-BY-NC-SA-4.0'),
		licenseUrl: z.string().url(),
		evaluatedAt: z.string().datetime(),
		state: z.enum(['AVAILABLE', 'UNAVAILABLE']),
		reason: z
			.enum(['NOT_INSTALLED', 'CHECKSUM_MISMATCH', 'INVALID_DATASET', 'READ_FAILED'])
			.nullable(),
		entries: z.array(englishProxyEntrySchema),
	})
	.strict()
	.superRefine((v, ctx) => {
		if (
			(v.state === 'AVAILABLE') !== (v.reason === null) ||
			v.entries.some((e) => (e.state === 'SOURCE_UNAVAILABLE') !== (v.state === 'UNAVAILABLE'))
		)
			ctx.addIssue({ code: 'custom', message: 'Availability mismatch' });
	});
export type EnglishProxyReport = z.infer<typeof englishProxyReportSchema>;
