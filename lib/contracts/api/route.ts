/** Both legacy Zod 3 domain contracts and Zod 4 translation contracts share this boundary. */
export interface Contract<T = unknown, I = unknown> {
	readonly _output: T;
	readonly _input: I;
	parse(value: unknown): T;
}
export function route<P extends Contract, Q extends Contract, R extends Contract>(
	path: string,
	summary: string,
	params: P,
	query: Q,
	response: R,
) {
	return { method: 'GET' as const, path, summary, params, query, response };
}
export type ReadRoute = ReturnType<typeof route>;
export type Input<S extends Contract> = S['_input'];
export type Output<S extends Contract> = S['_output'];
