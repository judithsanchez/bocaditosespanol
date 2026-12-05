import { z } from 'zod';
export const occurrenceInterpretationRoleSchema = z.enum([
	'AUXILIARY',
	'MAIN_VERB',
	'PREDICATIVE',
	'MODIFIER',
	'SUBJECT',
	'OBJECT',
	'CONNECTOR',
]);
export type OccurrenceInterpretationRole = z.infer<typeof occurrenceInterpretationRoleSchema>;
