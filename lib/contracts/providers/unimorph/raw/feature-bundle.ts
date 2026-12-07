import { z } from 'zod';
// Validate the wire grammar without closing the vocabulary to future upstream features.
export const unimorphFeatureBundleSchema = z
	.string()
	.min(1)
	.max(2000)
	.refine(
		(value) => value.split(';').every((tag) => /^[A-Z0-9][A-Z0-9.+/{}_-]*$/u.test(tag)),
		'Malformed UniMorph feature bundle',
	);
export type UnimorphFeatureBundle = z.infer<typeof unimorphFeatureBundleSchema>;
