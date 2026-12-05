import { z } from 'zod';
export const regionKindSchema = z.enum(['COUNTRY', 'AREA']);
export type RegionKind = z.infer<typeof regionKindSchema>;
