import { z } from 'zod';
import { labelFeature } from '../label-feature';
export const prepositionTypeFeatureSchema = labelFeature(['SIMPLE', 'COMPOUND', 'LOCUTION']);
export type PrepositionTypeFeature = z.infer<typeof prepositionTypeFeatureSchema>;
