import { z } from 'zod';
import { labelFeature } from '../label-feature';
export const regularityFeatureSchema = labelFeature(['REGULAR', 'STEM_CHANGE', 'IRREGULAR']);
export type RegularityFeature = z.infer<typeof regularityFeatureSchema>;
