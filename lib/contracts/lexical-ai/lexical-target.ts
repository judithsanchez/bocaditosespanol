import { z } from 'zod/v4';
import { lexicalText, lexicalPosSchema, nameKindSchema } from './primitives';
export const lexicalTargetSchema = z
	.object({
		targetId: lexicalText,
		lemma: lexicalText,
		partOfSpeech: lexicalPosSchema,
		kind: z.enum(['LEXICAL', 'PROPER_NAME']),
		nameKind: nameKindSchema.nullable(),
	})
	.strict();
export type LexicalTarget = z.infer<typeof lexicalTargetSchema>;
