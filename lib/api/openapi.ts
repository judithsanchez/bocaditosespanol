import { zodToJsonSchema } from 'zod-to-json-schema';
import { toJSONSchema } from 'zod/v4';
import { apiErrorSchema } from '../contracts/api/error';
import type { Contract, ReadRoute } from '../contracts/api/route';
// Erase converter generics at the version boundary, not the runtime contract validation.
const convertV4 = toJSONSchema as (
	schema: unknown,
	options: { io: 'input' },
) => Record<string, unknown>;
const convertV3 = zodToJsonSchema as (
	schema: unknown,
	options: { $refStrategy: 'none'; target: 'jsonSchema7' },
) => Record<string, unknown>;
function jsonSchema(schema: Contract): Record<string, unknown> {
	const result = (
		'_zod' in schema
			? convertV4(schema, { io: 'input' })
			: convertV3(schema, { $refStrategy: 'none', target: 'jsonSchema7' })
	) as Record<string, unknown>;
	const { $schema, ...rest } = result;
	return rest;
}
export function openApi(routes: Record<string, ReadRoute>, admin: boolean, origin: string) {
	const paths: Record<string, unknown> = {};
	for (const [name, r] of Object.entries(routes)) {
		const parameters = (schema: Contract, location: string) => {
			const json = jsonSchema(schema);
			return Object.entries((json.properties ?? {}) as Record<string, unknown>).map(
				([name, property]) => ({
					name,
					in: location,
					required: location === 'path' || ((json.required ?? []) as string[]).includes(name),
					schema: property,
				}),
			);
		};
		paths[r.path] = {
			get: {
				operationId: (admin ? 'admin_' : 'learner_') + name,
				summary: r.summary,
				parameters: [...parameters(r.params, 'path'), ...parameters(r.query, 'query')],
				responses: {
					'200': {
						description: 'Validated response',
						content: { 'application/json': { schema: jsonSchema(r.response) } },
					},
					...Object.fromEntries(
						[400, 403, 404, 405, 409, 429, 500, 503].map((status) => [
							status,
							{
								description: (
									{
										400: 'Invalid request',
										403: 'Untrusted local origin or host',
										404: 'Resource absent or not visible',
										405: 'Read-only method required',
										409: 'Requested data not ready',
										429: 'Local request capacity exceeded',
										500: 'Internal validation or server failure',
										503: 'Database unavailable',
									} as Record<number, string>
								)[status],
								content: { 'application/json': { schema: jsonSchema(apiErrorSchema) } },
							},
						]),
					),
				},
			},
		};
	}
	return {
		openapi: '3.1.0',
		info: {
			title: admin ? 'Bocaditos local admin reads' : 'Bocaditos learner reads',
			version: '1.0.0',
			description:
				'Local-only read service. No authentication, AI executions or writes. Collections use ascending UUID keyset pagination; sentence pages pin immutable revision/run IDs. Custom Zod cross-field checks are enforced at runtime.',
		},
		servers: [{ url: origin }],
		paths,
	};
}
