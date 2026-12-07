import { z } from 'zod';
import { labelFeature } from '../label-feature';
export const interjectionTypeFeatureSchema = labelFeature([
	'ONOMATOPOEIC',
	'COURTESY',
	'EMPHATIC',
	'VULGAR',
	'GENERIC',
]);
export type InterjectionTypeFeature = z.infer<typeof interjectionTypeFeatureSchema>;
