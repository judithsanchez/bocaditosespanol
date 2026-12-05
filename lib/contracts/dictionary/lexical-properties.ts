import { feature } from '../grammar/feature';
import { lexicalPropertiesVerbClassSchema } from './verb-class';
import { z } from 'zod';
// Sense-specific lexical properties; contextual reflexivity is not an entry-wide flag.
export const lexicalPropertiesSchema = z
	.object({
		verbClass: feature(lexicalPropertiesVerbClassSchema),
	})
	.strict();
export type LexicalProperties = z.infer<typeof lexicalPropertiesSchema>;
