import { z } from 'zod';
export const lexicalPropertiesVerbClassSchema = z.enum([
	'TRANSITIVE',
	'INTRANSITIVE',
	'PRONOMINAL',
	'COPULATIVE',
	'IMPERSONAL',
]);
export type LexicalPropertiesVerbClass = z.infer<typeof lexicalPropertiesVerbClassSchema>;
