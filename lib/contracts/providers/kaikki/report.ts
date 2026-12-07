import { dictionaryEvidenceAttributionSchema } from './attribution';
import { dictionaryEvidenceLookupSchema } from './lookup';
import { dictionaryEvidenceRelationsSchema } from './relation';
import { dictionaryEvidenceStatsSchema } from './stats';
import { text } from './text';
import { z } from 'zod';
export const dictionaryEvidenceSchema = z
	.object({
		mode: z.literal('SOURCE_EVIDENCE'),
		acceptedDictionaryWrites: z.literal(0),
		aiCalls: z.literal(0),
		adapterVersion: z.literal('kaikki-v1'),
		sourceKind: z.literal('DEPRECATED_POSTPROCESSED_WORD_SAMPLES'),
		attribution: dictionaryEvidenceAttributionSchema,
		seedWords: z.array(text),
		unqueriedSeedWords: z.array(text),
		lookups: z.array(dictionaryEvidenceLookupSchema),
		relations: z.array(dictionaryEvidenceRelationsSchema),
		stats: dictionaryEvidenceStatsSchema,
	})
	.strict();
export type DictionaryEvidence = z.infer<typeof dictionaryEvidenceSchema>;
