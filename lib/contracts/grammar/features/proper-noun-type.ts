import { z } from 'zod';
import { labelFeature } from '../label-feature';
export const properNounTypeFeatureSchema = labelFeature([
	'PERSON_NAME',
	'SURNAME',
	'PLACE_NAME',
	'OTHER',
]);
export type ProperNounTypeFeature = z.infer<typeof properNounTypeFeatureSchema>;
