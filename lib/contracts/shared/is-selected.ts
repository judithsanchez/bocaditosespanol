import { selectionSchema } from './selection';
import { z } from 'zod';
export function isSelected(value: z.infer<typeof selectionSchema>): boolean {
	const row = selectionSchema.parse(value);
	return (
		row.ownerOverride === 'INCLUDE' || (row.ownerOverride === 'INHERIT' && row.automaticSelected)
	);
}
