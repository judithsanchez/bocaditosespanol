import { genderFeatureSchema } from './features/gender';
import { numberFeatureSchema } from './features/number';
export const nominal = {
	gender: genderFeatureSchema,
	number: numberFeatureSchema,
};
