import type { PageQuery } from '../contracts/api/pagination';
export function keyset(q: PageQuery) {
	return { take: q.limit + 1, orderBy: { id: 'asc' as const } };
}
export function after(q: PageQuery) {
	return q.cursor ? { id: { gt: q.cursor } } : {};
}
export function page<T extends { id: string }>(rows: T[], q: PageQuery) {
	const more = rows.length > q.limit;
	const items = rows.slice(0, q.limit);
	return { items, nextCursor: more ? items[items.length - 1].id : null };
}
