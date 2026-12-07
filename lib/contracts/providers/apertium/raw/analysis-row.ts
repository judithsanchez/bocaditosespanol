import { z } from 'zod';

// APy /analyze: [native lexical analyses, original surface plus trailing text].
// Native tag parsing and requested-word correspondence belong to the adapter.
export const apertiumAnalysisRowSchema = z.tuple([z.string(), z.string()]);
export type ApertiumAnalysisRow = z.infer<typeof apertiumAnalysisRowSchema>;
