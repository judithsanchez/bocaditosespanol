import { z } from 'zod';
export const decisionStateSchema = z.enum(['CANDIDATE', 'ACCEPTED', 'REJECTED']);
export type DecisionState = z.infer<typeof decisionStateSchema>;
