import { z } from 'zod';
export const grammarCountingUnitSchema = z.enum([
	'CLAUSE',
	'VERBAL_CONSTRUCTION',
	'CONDITIONAL_CONSTRUCTION',
	'CLITIC',
	'CLITIC_CLUSTER',
	'OBJECT_CONSTRUCTION',
	'COPULAR_CONSTRUCTION',
	'PREPOSITIONAL_CONSTRUCTION',
	'CLAUSE_RELATION',
	'RELATIVE_CLAUSE',
]);
export type GrammarCountingUnit = z.infer<typeof grammarCountingUnitSchema>;
