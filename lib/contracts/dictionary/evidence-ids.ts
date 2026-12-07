import { z } from 'zod';
import { uniqueIds } from '../shared/unique-ids';
export const evidenceIds = uniqueIds.refine((ids) => ids.length > 0, 'Evidence required');
export type EvidenceIds = z.infer<typeof evidenceIds>;
