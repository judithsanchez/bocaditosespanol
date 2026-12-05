import { z } from 'zod';
import { labelFeature } from '../label-feature';
export const voiceFeatureSchema = labelFeature(['ACTIVE', 'PASSIVE']);
export type VoiceFeature = z.infer<typeof voiceFeatureSchema>;
