import { z } from 'zod';
import { labelFeature } from '../label-feature';
export const numeralTypeFeatureSchema = labelFeature([
	'CARDINAL',
	'ORDINAL',
	'MULTIPLICATIVE',
	'FRACTIONAL',
]);
export type NumeralTypeFeature = z.infer<typeof numeralTypeFeatureSchema>;
