import { z } from 'zod';
import { labelFeature } from '../label-feature';
export const pronounPositionFeatureSchema = labelFeature(['ENCLITIC', 'PROCLITIC', 'TONIC']);
export type PronounPositionFeature = z.infer<typeof pronounPositionFeatureSchema>;
