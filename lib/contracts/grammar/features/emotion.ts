import { z } from 'zod';
import { labelFeature } from '../label-feature';
export const emotionFeatureSchema = labelFeature([
	'SURPRISE',
	'JOY',
	'PAIN',
	'ANGER',
	'GREETING',
	'OTHER',
]);
export type EmotionFeature = z.infer<typeof emotionFeatureSchema>;
