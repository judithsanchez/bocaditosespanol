import { z } from 'zod';
import { labelFeature } from '../label-feature';
export const degreeFeatureSchema = labelFeature(['POSITIVE', 'COMPARATIVE', 'SUPERLATIVE']);
export type DegreeFeature = z.infer<typeof degreeFeatureSchema>;
