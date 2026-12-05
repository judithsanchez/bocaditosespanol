import { z } from 'zod';
import { labelFeature } from '../label-feature';
export const articleTypeFeatureSchema = labelFeature(['DEFINITE', 'INDEFINITE']);
export type ArticleTypeFeature = z.infer<typeof articleTypeFeatureSchema>;
