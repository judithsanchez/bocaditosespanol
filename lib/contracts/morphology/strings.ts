import { nonempty } from './nonempty';
import { z } from 'zod';
export const strings = z
	.array(nonempty)
	.refine((xs) => new Set(xs).size === xs.length, 'Duplicate values');
export type Strings = z.infer<typeof strings>;
