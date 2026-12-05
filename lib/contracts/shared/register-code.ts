import { z } from 'zod';
export const registerCodeSchema = z.enum([
	'NEUTRAL',
	'FORMAL',
	'INFORMAL',
	'SLANG',
	'VULGAR',
	'LITERARY',
	'ARCHAIC',
]);
export type RegisterCode = z.infer<typeof registerCodeSchema>;
