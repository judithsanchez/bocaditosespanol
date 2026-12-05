import { z } from 'zod';
export const entryRelationKindSchema = z.enum([
	'DERIVATION',
	'PRONOMINAL_VARIANT',
	'PARTICIPLE_ADJECTIVE',
]);
export type EntryRelationKind = z.infer<typeof entryRelationKindSchema>;
