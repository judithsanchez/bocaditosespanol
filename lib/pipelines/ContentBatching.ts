import {ACTIVE_PROVIDER, PROVIDER_BATCH_CONFIGS} from '../config/AIConfig';
import type {BatchProgress} from '../utils/BatchProcessor';

export interface BatchStepOptions {
	batchSize?: number;
	onProgress?: (progress: BatchProgress) => void;
}

export const CONTENT_STAGES = [
	'format', 'identify', 'translate', 'insights', 'senses', 'cognates', 'slang', 'grammar',
] as const;
export type ContentStage = (typeof CONTENT_STAGES)[number];
export type EnrichmentStage = Exclude<ContentStage, 'format' | 'identify'>;
export type ContentBatchSizes = Record<EnrichmentStage, number>;

/** Preserve the existing per-stage sizes unless the caller explicitly overrides them. */
export function resolveBatchSizes(overrides: Partial<ContentBatchSizes> = {}): ContentBatchSizes {
	const providerSize = PROVIDER_BATCH_CONFIGS[ACTIVE_PROVIDER.type].batchSize;
	const sizes: ContentBatchSizes = {
		translate: 5, insights: providerSize, senses: 10,
		cognates: 10, slang: providerSize, grammar: 10, ...overrides,
	};
	for (const size of Object.values(sizes)) validateBatchSize(size);
	return Object.freeze(sizes);
}

export function validateBatchSize(size: number): number {
	if (!Number.isSafeInteger(size) || size < 1) {
		throw new RangeError('Batch size must be a positive safe integer');
	}
	return size;
}

/** A shared, deterministic batch plan; it neither schedules nor invokes AI. */
export function* batchesOf<T>(items: readonly T[], size: number): Generator<T[]> {
	validateBatchSize(size);
	for (let offset = 0; offset < items.length; offset += size) {
		yield items.slice(offset, offset + size);
	}
}
