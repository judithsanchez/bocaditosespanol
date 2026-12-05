import { z } from 'zod';
import { labelFeature } from '../label-feature';
export const verbFormFeatureSchema = labelFeature(['FINITE', 'INFINITIVE', 'GERUND', 'PARTICIPLE']);
export type VerbFormFeature = z.infer<typeof verbFormFeatureSchema>;
