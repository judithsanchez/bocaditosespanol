import { feature } from '../feature';
import { z } from 'zod';
export const boolFeature = feature(z.boolean());
export type BoolFeature = z.infer<typeof boolFeature>;
