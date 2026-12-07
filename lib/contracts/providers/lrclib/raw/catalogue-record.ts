import { recordSchema } from './record';
import { lrclibSongMetadataSchema } from './song-metadata';
import { z } from 'zod';
export const catalogueRecordSchema = recordSchema.extend(lrclibSongMetadataSchema.shape);
export type CatalogueRecord = z.infer<typeof catalogueRecordSchema>;
