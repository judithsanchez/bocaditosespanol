import { z } from 'zod';
import { labelFeature } from '../label-feature';
export const numberFeatureSchema = labelFeature(['SINGULAR', 'PLURAL', 'SINGULAR_OR_PLURAL']);
export type NumberFeature = z.infer<typeof numberFeatureSchema>;
