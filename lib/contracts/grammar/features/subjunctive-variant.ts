import { z } from 'zod';
import { labelFeature } from '../label-feature';
export const subjunctiveVariantFeatureSchema = labelFeature(['RA', 'SE']);
export type SubjunctiveVariantFeature = z.infer<typeof subjunctiveVariantFeatureSchema>;
