import { id } from './id';
import { z } from 'zod';
export const uniqueIds = z
	.array(id)
	.refine((xs) => new Set(xs).size === xs.length, 'Duplicate IDs');
export type UniqueIds = z.infer<typeof uniqueIds>;
