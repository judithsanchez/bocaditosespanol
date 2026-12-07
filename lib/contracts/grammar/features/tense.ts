import { z } from 'zod';
import { labelFeature } from '../label-feature';
export const tenseFeatureSchema = labelFeature([
	'PRESENT',
	'IMPERFECT',
	'PRETERITE',
	'PRESENT_PERFECT',
	'PLUPERFECT',
	'PAST_ANTERIOR',
	'FUTURE',
	'FUTURE_PERFECT',
	'CONDITIONAL',
	'CONDITIONAL_PERFECT',
]);
export type TenseFeature = z.infer<typeof tenseFeatureSchema>;
