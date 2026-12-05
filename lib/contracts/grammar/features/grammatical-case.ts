import { z } from 'zod';
import { labelFeature } from '../label-feature';
export const grammaticalCaseFeatureSchema = labelFeature([
	'NOMINATIVE',
	'ACCUSATIVE',
	'DATIVE',
	'PREPOSITIONAL',
]);
export type GrammaticalCaseFeature = z.infer<typeof grammaticalCaseFeatureSchema>;
