import { z } from 'zod';
import { labelFeature } from '../label-feature';
export const functionFeatureSchema = labelFeature([
	'ADDITIVE',
	'ADVERSATIVE',
	'DISJUNCTIVE',
	'CAUSAL',
	'TEMPORAL',
	'CONDITIONAL',
	'CONCESSIVE',
	'CONSECUTIVE',
	'COMPARATIVE',
	'FINAL',
	'MODAL',
]);
export type FunctionFeature = z.infer<typeof functionFeatureSchema>;
