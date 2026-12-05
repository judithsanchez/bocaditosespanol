import { z } from 'zod';

export const ELELEX_COLUMNS = [
	'word',
	'tag',
	'level_freq@a1',
	'level_freq@a2',
	'level_freq@b1',
	'level_freq@b2',
	'level_freq@c1',
	'total_freq@total',
	'nb_doc@a1',
	'nb_doc@a2',
	'nb_doc@b1',
	'nb_doc@b2',
	'nb_doc@c1',
	'nb_doc@total',
] as const;
// Validate numeric text before coercion: empty cells must never become zero.
const numeric = z
	.string()
	.regex(/^\d+(?:\.\d+)?$/)
	.transform(Number)
	.pipe(z.number().finite().nonnegative());
const count = numeric.pipe(z.number().int().safe());
export const elelexRowSchema = z
	.tuple([
		z.string().min(1).max(200),
		z.string().min(1).max(100),
		numeric,
		numeric,
		numeric,
		numeric,
		numeric,
		numeric,
		count,
		count,
		count,
		count,
		count,
		count,
	])
	.superRefine((r, ctx) => {
		if (r.slice(8, 13).some((n) => Number(n) > r[13]))
			ctx.addIssue({ code: 'custom', message: 'Level document count exceeds total' });
	});
export type ElelexRow = z.infer<typeof elelexRowSchema>;
