import { z } from 'zod';
/** Stable ascending UUID keyset order. Reset cursor when changing filters. */
export const pageQuerySchema = z
	.object({
		limit: z.coerce.number().int().min(1).max(100).default(25),
		cursor: z.string().uuid().optional(),
	})
	.strict();
export type PageQuery = z.infer<typeof pageQuerySchema>;
export function pageSchema<T extends z.ZodTypeAny>(item: T) {
	return z.object({ items: z.array(item), nextCursor: z.string().uuid().nullable() }).strict();
}
export const idParamsSchema = z.object({ id: z.string().uuid() }).strict();
export const emptyQuerySchema = z.object({}).strict();
