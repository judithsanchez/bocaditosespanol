import { z } from 'zod';
import { labelFeature } from '../label-feature';
export const aspectFeatureSchema = labelFeature(['PERFECTIVE', 'IMPERFECTIVE']);
export type AspectFeature = z.infer<typeof aspectFeatureSchema>;
