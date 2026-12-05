import { id } from '../shared/id';
import { regionKindSchema } from '../shared/region-kind';
import { text } from '../shared/text';
import { version } from '../shared/version';
import { z } from 'zod';
export const regionSchema = z
	.object({ id, code: version, name: text, kind: regionKindSchema })
	.strict();
export type Region = z.infer<typeof regionSchema>;
