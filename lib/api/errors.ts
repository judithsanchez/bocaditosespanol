import type { ApiError as ErrorBody } from '../contracts/api/error';
export class ReadApiError extends Error {
	constructor(
		readonly status: number,
		readonly code: ErrorBody['error']['code'],
		message: string,
		readonly issues?: ErrorBody['error']['issues'],
		readonly retryAfterSeconds?: number,
	) {
		super(message);
	}
}
export function notFound(): never {
	throw new ReadApiError(404, 'NOT_FOUND', 'Resource not found.');
}

/** Only schema-owned paths and generic messages; never echo the submitted value. */
export function validationIssues(error: unknown) {
	if (!error || typeof error !== 'object' || !('issues' in error) || !Array.isArray(error.issues))
		return undefined;
	return error.issues.slice(0, 10).map((issue: { path?: unknown[]; code?: string }) => ({
		path:
			(issue.path ?? [])
				.filter((p) => typeof p === 'string' && /^[a-zA-Z0-9_]+$/.test(p))
				.join('.') || 'request',
		message:
			(
				{
					too_big: 'Value exceeds the allowed maximum.',
					too_small: 'Value is below the allowed minimum.',
					unrecognized_keys: 'Unknown parameter.',
					invalid_type: 'Incorrect value type.',
				} as Record<string, string>
			)[issue.code ?? ''] ?? 'Invalid value.',
	}));
}
