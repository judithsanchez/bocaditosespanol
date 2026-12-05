import { z } from 'zod';
import { labelFeature } from '../label-feature';
export const moodFeatureSchema = labelFeature(['INDICATIVE', 'SUBJUNCTIVE', 'IMPERATIVE']);
export type MoodFeature = z.infer<typeof moodFeatureSchema>;
