import { z } from 'zod';
import { labelFeature } from '../label-feature';
export const person = labelFeature(['FIRST', 'SECOND', 'THIRD']);
export type Person = z.infer<typeof person>;
