import { createHash, randomUUID } from 'node:crypto';
import { checkCancellation, requireCondition, SongProcessingError } from './errors';

export function memoryKey(input: unknown): string {
	return createHash('sha256').update(JSON.stringify(input)).digest('hex');
}
interface Flight<T> {
	promise: Promise<T>;
	controller: AbortController;
	waiters: number;
	cacheKey: string;
}

/** Process-local successful results only. No logger, disk, queue or provider imports. */
export class MemoryWorkCache<T> {
	private readonly entries = new Map<string, { value: T; bytes: number }>();
	private readonly flights = new Map<string, Flight<T>>();
	private bytes = 0;
	private generation = 0;
	private active = 0;
	private readonly latest = new Map<string, Flight<T>>();
	private readonly limits: { maxEntries: number; maxBytes: number; maxInFlight: number };
	constructor(limits = { maxEntries: 8, maxBytes: 16 * 1024 * 1024, maxInFlight: 4 }) {
		for (const n of Object.values(limits))
			requireCondition(Number.isSafeInteger(n) && n > 0, 'INVALID_POLICY');
		this.limits = { ...limits };
	}
	get size(): number {
		return this.entries.size;
	}
	get retainedBytes(): number {
		return this.bytes;
	}
	get(key: string): T | undefined {
		const entry = this.entries.get(key);
		if (!entry) return undefined;
		this.entries.delete(key);
		this.entries.set(key, entry);
		return structuredClone(entry.value);
	}
	clear(): void {
		this.generation++;
		this.entries.clear();
		this.bytes = 0;
		for (const flight of this.flights.values()) flight.controller.abort();
		this.flights.clear();
		this.latest.clear();
	}
	async run(
		key: string,
		work: (signal: AbortSignal) => Promise<T>,
		options: { fresh?: boolean; signal?: AbortSignal } = {},
	): Promise<T> {
		checkCancellation(options.signal);
		const old = !options.fresh && this.entries.get(key);
		if (old) {
			this.entries.delete(key);
			this.entries.set(key, old);
			return structuredClone(old.value);
		}
		let flight = !options.fresh ? this.flights.get(key) : undefined;
		if (flight?.controller.signal.aborted) {
			this.flights.delete(key);
			flight = undefined;
		}
		if (!flight) {
			// Cancelled work may ignore its signal. Count it until it actually settles.
			requireCondition(this.active < this.limits.maxInFlight, 'BUSY');
			this.active++;
			const controller = new AbortController(),
				generation = this.generation;
			// Fresh work is never joined to an earlier request.
			const flightKey = options.fresh ? `${key}:${randomUUID()}` : key;
			const created: Flight<T> = {
				controller,
				waiters: 0,
				cacheKey: key,
				promise: Promise.resolve(undefined as T),
			};
			this.latest.set(key, created);
			created.promise = Promise.resolve()
				.then(() => {
					checkCancellation(controller.signal);
					return work(controller.signal);
				})
				.then((value) => {
					checkCancellation(controller.signal);
					if (generation === this.generation && this.latest.get(key) === created)
						this.remember(key, value);
					return structuredClone(value);
				})
				.catch((error) => {
					throw error instanceof SongProcessingError
						? error
						: new SongProcessingError('WORK_FAILED');
				})
				.finally(() => {
					this.active--;
					if (this.flights.get(flightKey) === created) this.flights.delete(flightKey);
					if (![...this.flights.values()].some((f) => f.cacheKey === key)) this.latest.delete(key);
				});
			this.flights.set(flightKey, created);
			flight = created;
		}
		return this.join(flight, options.signal);
	}
	private join(flight: Flight<T>, signal?: AbortSignal): Promise<T> {
		flight.waiters++;
		return new Promise((resolve, reject) => {
			let settled = false;
			const finish = (action: () => void) => {
				if (settled) return;
				settled = true;
				signal?.removeEventListener('abort', abort);
				flight.controller.signal.removeEventListener('abort', abort);
				flight.waiters--;
				if (!flight.waiters) flight.controller.abort();
				action();
			};
			const abort = () => finish(() => reject(new SongProcessingError('CANCELLED')));
			signal?.addEventListener('abort', abort, { once: true });
			flight.controller.signal.addEventListener('abort', abort, { once: true });
			if (signal?.aborted || flight.controller.signal.aborted) abort();
			flight.promise.then(
				(value) => finish(() => resolve(structuredClone(value))),
				(error) => finish(() => reject(error)),
			);
		});
	}
	private remember(key: string, value: T): void {
		const bytes = Buffer.byteLength(JSON.stringify(value), 'utf8');
		const old = this.entries.get(key);
		if (old) {
			this.bytes -= old.bytes;
			this.entries.delete(key);
		}
		if (bytes > this.limits.maxBytes) return;
		while (
			this.entries.size >= this.limits.maxEntries ||
			this.bytes + bytes > this.limits.maxBytes
		) {
			const oldest = this.entries.keys().next().value!;
			this.bytes -= this.entries.get(oldest)!.bytes;
			this.entries.delete(oldest);
		}
		this.entries.set(key, { value: structuredClone(value), bytes });
		this.bytes += bytes;
	}
}
