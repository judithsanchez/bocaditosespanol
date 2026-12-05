import { z } from 'zod';
import { labelFeature } from '../label-feature';
export const animacyFeatureSchema = labelFeature(['ANIMATE', 'INANIMATE', 'ANIMATE_OR_INANIMATE']);
export type AnimacyFeature = z.infer<typeof animacyFeatureSchema>;
