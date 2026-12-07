import { z } from 'zod';
import { labelFeature } from '../label-feature';
export const comparisonFormationFeatureSchema = labelFeature(['SYNTHETIC']);
export type ComparisonFormationFeature = z.infer<typeof comparisonFormationFeatureSchema>;
