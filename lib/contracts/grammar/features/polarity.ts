import { z } from 'zod';
import { labelFeature } from '../label-feature';
export const polarityFeatureSchema = labelFeature(['AFFIRMATIVE', 'NEGATIVE']);
export type PolarityFeature = z.infer<typeof polarityFeatureSchema>;
