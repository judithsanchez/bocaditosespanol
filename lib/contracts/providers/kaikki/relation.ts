import { dictionaryEvidenceRelationsKindSchema } from './relation-kind';
import { dictionaryEvidenceRelationsStateSchema } from './relation-state';
import { text } from './text';
import { z } from 'zod';
export const dictionaryEvidenceRelationsSchema = z
	.object({
		fromWord: text,
		entryKey: text,
		senseKey: text,
		kind: dictionaryEvidenceRelationsKindSchema,
		target: text,
		state: dictionaryEvidenceRelationsStateSchema,
	})
	.strict();
export type DictionaryEvidenceRelations = z.infer<typeof dictionaryEvidenceRelationsSchema>;
