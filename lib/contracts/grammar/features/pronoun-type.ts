import { z } from 'zod';
import { labelFeature } from '../label-feature';
export const pronounTypeFeatureSchema = labelFeature([
	'PERSONAL',
	'DEMONSTRATIVE',
	'POSSESSIVE',
	'RELATIVE',
	'INTERROGATIVE',
	'EXCLAMATIVE',
	'INDEFINITE',
	'NEGATIVE',
]);
export type PronounTypeFeature = z.infer<typeof pronounTypeFeatureSchema>;
