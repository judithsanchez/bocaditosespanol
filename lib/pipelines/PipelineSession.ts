import {createHash} from 'crypto';

export interface SessionStep<T> {
	name: string;
	process(input: T): Promise<T>;
	/** Must establish success, including errors returned as data. False never caches a prefix. */
	canReuse(before: T, after: T): boolean;
}

export interface StageMetric {
	stage: string;
	status: 'executed' | 'reused' | 'unverified' | 'failed';
	durationMs: number;
}

export interface SessionResult<T> {
	value: T;
	stages: StageMetric[];
}

interface Checkpoint<T> {
	value: T;
	nextStep: number;
	bytes: number;
}

/** Only hashes leave the private in-memory checkpoint map. No persistence or logging. */
export function sessionKey(value: unknown): string {
	return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

/** Bounded LRU of successful prefixes. Serializes runs so mutable steps never overlap. */
export class PipelineSession<T> {
	private readonly checkpoints = new Map<string, Checkpoint<T>>();
	private bytes = 0;
	private queue: Promise<unknown> = Promise.resolve();
	private generation = 0;
	private readonly limits: {maxEntries: number; maxBytes: number};

	constructor(limits = {maxEntries: 8, maxBytes: 16 * 1024 * 1024}) {
		for (const limit of [limits.maxEntries, limits.maxBytes]) {
			if (!Number.isSafeInteger(limit) || limit < 1) throw new RangeError('Invalid session limit');
		}
		this.limits = Object.freeze({...limits});
	}

	clear(): void {
		this.generation++;
		this.checkpoints.clear();
		this.bytes = 0;
	}

	get size(): number { return this.checkpoints.size; }
	get retainedBytes(): number { return this.bytes; }

	run(
		key: string, initial: T, steps: readonly SessionStep<T>[],
		options: {fresh?: boolean; onStage?: (metric: StageMetric) => void} = {},
	): Promise<SessionResult<T>> {
		// Snapshot at submission, not after another queued invocation has mutated its input.
		const input = structuredClone(initial);
		const generation = this.generation;
		const stages = steps.map(step => ({...step}));
		const execution = {...options};
		const work = this.queue.then(() => this.execute(key, input, stages, execution, generation));
		// A settled queue must not retain the last full result outside the bounded cache.
		this.queue = work.then(() => undefined, () => undefined);
		return work;
	}

	private async execute(
		key: string, initial: T, steps: readonly SessionStep<T>[],
		options: {fresh?: boolean; onStage?: (metric: StageMetric) => void}, generation: number,
	): Promise<SessionResult<T>> {
		const cached = !options.fresh && generation === this.generation
			? this.checkpoints.get(key) : undefined;
		let value = structuredClone(cached?.value ?? initial);
		const start = cached?.nextStep ?? 0;
		const stages: StageMetric[] = [];
		let reusablePrefix = true;
		if (cached) {
			this.checkpoints.delete(key);
			this.checkpoints.set(key, cached);
		}
		const record = (metric: StageMetric) => {
			stages.push(metric);
			options.onStage?.({...metric});
		};
		for (let index = 0; index < steps.length; index++) {
			const step = steps[index];
			if (index < start) {
				record({stage: step.name, status: 'reused', durationMs: 0});
				continue;
			}
			const before = structuredClone(value);
			const started = performance.now();
			try {
				value = await step.process(value);
				const valid = step.canReuse(before, value);
				reusablePrefix = reusablePrefix && valid;
				if (reusablePrefix && generation === this.generation) {
					this.remember(key, value, index + 1);
				}
				record({stage: step.name, status: valid ? 'executed' : 'unverified',
					durationMs: performance.now() - started});
			} catch (error) {
				record({stage: step.name, status: 'failed', durationMs: performance.now() - started});
				throw error;
			}
		}
		return {value: structuredClone(value), stages};
	}

	private remember(key: string, value: T, nextStep: number): void {
		const bytes = Buffer.byteLength(JSON.stringify(value), 'utf8');
		if (bytes > this.limits.maxBytes) return;
		const old = this.checkpoints.get(key);
		if (old) { this.bytes -= old.bytes; this.checkpoints.delete(key); }
		while (this.checkpoints.size >= this.limits.maxEntries || this.bytes + bytes > this.limits.maxBytes) {
			const oldest = this.checkpoints.keys().next().value as string;
			this.bytes -= this.checkpoints.get(oldest)!.bytes;
			this.checkpoints.delete(oldest);
		}
		this.checkpoints.set(key, {value: structuredClone(value), nextStep, bytes});
		this.bytes += bytes;
	}
}
