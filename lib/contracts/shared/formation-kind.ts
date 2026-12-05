import { z } from 'zod';
export const formationKindSchema = z.enum(['DIMINUTIVE']);
export type FormationKind = z.infer<typeof formationKindSchema>;
