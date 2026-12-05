import { z } from 'zod';
import { labelFeature } from '../label-feature';
export const determinerTypeFeatureSchema = labelFeature([
	'DEMONSTRATIVE',
	'POSSESSIVE',
	'INDEFINITE',
	'INTERROGATIVE',
	'EXCLAMATIVE',
	'RELATIVE',
]);
export type DeterminerTypeFeature = z.infer<typeof determinerTypeFeatureSchema>;
