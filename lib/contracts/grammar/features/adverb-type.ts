import { z } from 'zod';
import { labelFeature } from '../label-feature';
export const adverbTypeFeatureSchema = labelFeature([
	'MANNER',
	'TIME',
	'PLACE',
	'DEGREE',
	'AFFIRMATION',
	'NEGATION',
	'INTERROGATIVE',
	'EXCLAMATIVE',
	'DOUBT',
	'RELATIVE',
]);
export type AdverbTypeFeature = z.infer<typeof adverbTypeFeatureSchema>;
