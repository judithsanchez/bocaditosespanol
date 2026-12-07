import { z } from 'zod';

export type SongErrorCode =
	| 'INVALID_INPUT'
	| 'INVALID_SOURCE'
	| 'INVALID_DICTIONARY'
	| 'INVALID_ANALYSIS'
	| 'INVALID_POLICY'
	| 'CANCELLED'
	| 'BUSY'
	| 'WORK_FAILED';

/** Never attach source-bearing validation issues, provider errors or inputs. */
export class SongProcessingError extends Error {
	constructor(readonly code: SongErrorCode) {
		super(code);
		this.name = 'SongProcessingError';
	}
}

export function parse<T extends z.ZodTypeAny>(
	schema: T,
	value: unknown,
	code: SongErrorCode = 'INVALID_INPUT',
): z.infer<T> {
	const result = schema.safeParse(value);
	if (!result.success) throw new SongProcessingError(code);
	return result.data;
}

export function requireCondition(condition: unknown, code: SongErrorCode): asserts condition {
	if (!condition) throw new SongProcessingError(code);
}

export function checkCancellation(signal?: AbortSignal): void {
	if (signal?.aborted) throw new SongProcessingError('CANCELLED');
}
