import { z } from 'zod';
import { EFLLEX_COLUMNS as columns } from './columns';
const numberText = z
	.string()
	.regex(/^\d+(?:\.\d+)?$/)
	.transform(Number)
	.pipe(z.number().finite().nonnegative());
// Validate all columns; only the first 14 aggregate fields enter mapped evidence.
export const efllexRowSchema = z
	.array(z.string())
	.length(columns.length)
	.transform((cells, ctx) => {
		const parsed = z.tuple([z.string().min(1), z.string().min(1)]).safeParse(cells.slice(0, 2));
		const numbers = z.array(numberText).safeParse(cells.slice(2));
		if (!parsed.success || !numbers.success) {
			ctx.addIssue({ code: 'custom', message: 'Invalid EFLLex row' });
			return z.NEVER;
		}
		return { word: parsed.data[0], tag: parsed.data[1], values: numbers.data.slice(0, 12) };
	});
export type EfllexRow = z.infer<typeof efllexRowSchema>;
