import { z } from 'zod';
// Owner-chosen CEFR bands shared by songs and learners: A = A1–A2, B = B1–B2, C = C1–C2.
export const LEVEL_BANDS = ['A', 'B', 'C'] as const;
export const levelBandSchema = z.enum(LEVEL_BANDS);
export type LevelBand = z.infer<typeof levelBandSchema>;
