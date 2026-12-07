import { z } from 'zod';

// Separators inserted by our batch adapter, not lexical readings to import.
export const apertiumSeparatorRowSchema = z.tuple([
	z.enum(['./*.', './.<sent>']),
	z.string().refine((value) => value.trim() === '.', 'Invalid batch separator'),
]);
export type ApertiumSeparatorRow = z.infer<typeof apertiumSeparatorRowSchema>;
