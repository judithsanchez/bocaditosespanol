import { z } from 'zod';
export const formMorphologyStateSchema = z.enum([
	'ANALYZED',
	'UNKNOWN',
	'UNSUPPORTED',
	'FAILED',
	'REVIEW_MARKED_FORM',
	'DISPLAY_ONLY',
]);
export type FormMorphologyState = z.infer<typeof formMorphologyStateSchema>;
