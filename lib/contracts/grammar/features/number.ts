import { z } from 'zod';
import { labelFeature } from '../label-feature';
export const numberFeatureSchema = labelFeature(['SINGULAR', 'PLURAL']);
export type NumberFeature = z.infer<typeof numberFeatureSchema>;
