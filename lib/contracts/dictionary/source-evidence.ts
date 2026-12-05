import { id } from '../shared/id';
import { sourceKindSchema } from '../shared/source-kind';
import { text } from '../shared/text';
import { version } from '../shared/version';
import { z } from 'zod';
export const sourceEvidenceSchema = z
	.object({
		id,
		kind: sourceKindSchema,
		sourceName: text,
		sourceVersion: text.nullable(),
		adapterVersion: version,
		retrievedAt: z.string().datetime(),
		recordKey: z
			.string()
			.regex(/^[\p{L}\p{N}._:-]{1,200}$/u)
			.nullable(),
	})
	.strict();
export type SourceEvidence = z.infer<typeof sourceEvidenceSchema>;
