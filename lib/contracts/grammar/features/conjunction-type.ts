import { z } from 'zod';
import { labelFeature } from '../label-feature';
export const conjunctionTypeFeatureSchema = labelFeature(['COORDINATING', 'SUBORDINATING']);
export type ConjunctionTypeFeature = z.infer<typeof conjunctionTypeFeatureSchema>;
