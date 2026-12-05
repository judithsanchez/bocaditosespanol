import { z } from 'zod';
import { labelFeature } from '../label-feature';
export const conjunctionTypeFeatureSchema = labelFeature([
	'COORDINATING',
	'SUBORDINATING',
	'ADVERBIAL',
]);
export type ConjunctionTypeFeature = z.infer<typeof conjunctionTypeFeatureSchema>;
