import { z } from 'zod';
import { pageSchema } from './pagination';
import { sourceEvidenceSchema } from '../dictionary/source-evidence';
import { senseSchema } from '../dictionary/sense';
import { formAnalysisSchema } from '../dictionary/form-analysis';
import { variantSchema } from '../dictionary/variant';
import { formationSchema } from '../dictionary/formation';
import { entryRelationSchema } from '../dictionary/entry-relation';
import { regionSchema } from '../dictionary/region';
export const apiSenseSchema = senseSchema
	.extend({ evidence: z.array(sourceEvidenceSchema) })
	.strict();
export const sensePageSchema = pageSchema(apiSenseSchema);
export const apiAnalysisSchema = formAnalysisSchema
	.extend({
		spelling: z.string(),
		varieties: z.array(regionSchema),
		evidence: z.array(sourceEvidenceSchema),
	})
	.strict();
export const analysisPageSchema = pageSchema(apiAnalysisSchema);
export const apiVariantSchema = z
	.object({ variant: variantSchema, spelling: z.string(), evidence: z.array(sourceEvidenceSchema) })
	.strict();
export const variantPageSchema = pageSchema(apiVariantSchema);
export const apiFormationSchema = formationSchema.extend({
	spelling: z.string(),
	evidence: z.array(sourceEvidenceSchema),
});
export const formationPageSchema = pageSchema(apiFormationSchema);
export const apiRelationSchema = z
	.object({
		id: z.string().uuid(),
		relation: entryRelationSchema,
		evidence: z.array(sourceEvidenceSchema),
	})
	.strict();
export const relationPageSchema = pageSchema(apiRelationSchema);
export const regionPageSchema = pageSchema(regionSchema);
export const evidencePageSchema = pageSchema(sourceEvidenceSchema);
