import { z } from 'zod';
import { labelFeature } from '../label-feature';
export const genderFeatureSchema = labelFeature([
	'MASCULINE',
	'FEMININE',
	'NEUTER',
	'COMMON',
	'AMBIGUOUS',
	'MASCULINE_OR_FEMININE',
]);
export type GenderFeature = z.infer<typeof genderFeatureSchema>;
