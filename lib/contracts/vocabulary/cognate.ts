import { z } from 'zod/v4';

/** Whether an English speaker can guess a Spanish word (COGNATE) or is misled by a look-alike
 * (FALSE_FRIEND). UNSURE when the evidence is partial. Decided by code only. */
export const cognateSchema = z.enum(['COGNATE', 'FALSE_FRIEND', 'UNSURE', 'NONE']);
export type Cognate = z.infer<typeof cognateSchema>;
