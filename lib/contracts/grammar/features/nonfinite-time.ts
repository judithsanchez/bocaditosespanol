import { z } from 'zod';
import { labelFeature } from '../label-feature';
export const nonfiniteTimeFeatureSchema = labelFeature(['PRESENT', 'PAST']);
export type NonfiniteTimeFeature = z.infer<typeof nonfiniteTimeFeatureSchema>;
