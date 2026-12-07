import { z } from 'zod';
export const nonempty = z
	.string()
	.min(1)
	.refine((s) => s.trim().length > 0, 'Empty value');
export type Nonempty = z.infer<typeof nonempty>;
