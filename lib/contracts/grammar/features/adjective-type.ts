import { z } from 'zod';
import { labelFeature } from '../label-feature';
export const adjectiveTypeFeatureSchema = labelFeature([
	'ORDINAL',
	'POSSESSIVE',
	'INTERROGATIVE',
	'INDEFINITE',
]);
export type AdjectiveTypeFeature = z.infer<typeof adjectiveTypeFeatureSchema>;
