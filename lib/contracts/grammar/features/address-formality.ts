import { z } from 'zod';
import { labelFeature } from '../label-feature';
export const addressFormalityFeatureSchema = labelFeature(['FORMAL', 'INFORMAL']);
export type AddressFormalityFeature = z.infer<typeof addressFormalityFeatureSchema>;
