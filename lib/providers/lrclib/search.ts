import { z } from 'zod';
import {
	lrclibSearchRecordSchema,
	type LrclibSearchRecord,
} from '../../contracts/providers/lrclib/raw/search-record';
const TTL = 10 * 60 * 1000,
	MAX_CACHE = 100,
	MAX_PENDING = 2;
const responseSchema = z.array(lrclibSearchRecordSchema).max(20);
export class LrclibSearchError extends Error {
	constructor(
		readonly code: 'BUSY' | 'UNAVAILABLE' | 'TIMEOUT' | 'INVALID_RESPONSE',
		readonly retryAfterSeconds = 0,
	) {
		super(code);
	}
}
/** Metadata-only LRU. No lyrics or failed results retained. One upstream request at a time. */
export class LrclibSearch {
	private readonly cache = new Map<string, { expires: number; items: LrclibSearchRecord[] }>();
	private readonly pending = new Map<string, Promise<LrclibSearchRecord[]>>();
	private tail: Promise<unknown> = Promise.resolve();
	private nextRequestAt = 0;
	private cooldownUntil = 0;
	async search(query: string): Promise<LrclibSearchRecord[]> {
		const key = query.normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('es');
		const cached = this.cache.get(key);
		if (cached && cached.expires > Date.now()) {
			this.cache.delete(key);
			this.cache.set(key, cached);
			return cached.items;
		}
		this.cache.delete(key);
		const same = this.pending.get(key);
		if (same) return same;
		if (this.cooldownUntil > Date.now())
			throw new LrclibSearchError('BUSY', Math.ceil((this.cooldownUntil - Date.now()) / 1000));
		if (this.pending.size >= MAX_PENDING) throw new LrclibSearchError('BUSY', 2);
		const queuedAt = Date.now();
		const job = this.tail.then(async () => {
			if (Date.now() - queuedAt > 2000) throw new LrclibSearchError('BUSY', 2);
			if (this.cooldownUntil > Date.now())
				throw new LrclibSearchError('BUSY', Math.ceil((this.cooldownUntil - Date.now()) / 1000));
			// Reject an overloaded queue rather than leave stale type-ahead work waiting.
			const wait = this.nextRequestAt - Date.now();
			if (wait > 0) await new Promise((r) => setTimeout(r, wait));
			try {
				const url = new URL('https://lrclib.net/api/v2/search');
				url.searchParams.set('q', key);
				const response = await fetch(url, {
					headers: {
						'User-Agent':
							'BocaditosEspanol/0.1 (https://github.com/judithsanchez/bocaditosespanol)',
						Accept: 'application/json',
					},
					signal: AbortSignal.timeout(7000),
					redirect: 'error',
				});
				if (response.status === 429 || response.status === 503) {
					const value = response.headers.get('retry-after');
					const seconds =
						value && /^\d+$/.test(value)
							? Number(value)
							: value
								? Math.max(0, (Date.parse(value) - Date.now()) / 1000)
								: NaN;
					const retry = Number.isFinite(seconds) ? Math.max(1, seconds) : 30;
					this.cooldownUntil =
						Date.now() + Math.ceil(retry * 1000) + Math.floor(Math.random() * 250) + 1;
					await response.body?.cancel();
					throw new LrclibSearchError('BUSY', Math.ceil(retry + 0.25));
				}
				if (!response.ok) {
					await response.body?.cancel();
					throw new LrclibSearchError('UNAVAILABLE');
				}
				if (!response.headers.get('content-type')?.includes('application/json')) {
					await response.body?.cancel();
					throw new LrclibSearchError('INVALID_RESPONSE');
				}
				const reader = response.body?.getReader();
				if (!reader) throw new LrclibSearchError('INVALID_RESPONSE');
				const chunks: Uint8Array[] = [];
				let bytes = 0;
				try {
					while (true) {
						const { done, value } = await reader.read();
						if (done) break;
						bytes += value.byteLength;
						if (bytes > 128000) {
							await reader.cancel();
							throw new LrclibSearchError('INVALID_RESPONSE');
						}
						chunks.push(value);
					}
				} finally {
					reader.releaseLock();
				}
				const items = responseSchema.parse(JSON.parse(Buffer.concat(chunks).toString('utf8')));
				const distinct = [...new Map(items.map((item) => [item.id, item])).values()];
				this.cache.set(key, { expires: Date.now() + TTL, items: distinct });
				while (this.cache.size > MAX_CACHE) this.cache.delete(this.cache.keys().next().value!);
				return distinct;
			} catch (error) {
				if (error instanceof LrclibSearchError) throw error;
				throw new LrclibSearchError(
					error instanceof z.ZodError || error instanceof SyntaxError
						? 'INVALID_RESPONSE'
						: error instanceof Error &&
							  (error.name === 'TimeoutError' || error.name === 'AbortError')
							? 'TIMEOUT'
							: 'UNAVAILABLE',
				);
			} finally {
				this.nextRequestAt = Date.now() + 300;
			}
		});
		this.pending.set(key, job);
		this.tail = job.catch(() => {});
		try {
			return await job;
		} finally {
			this.pending.delete(key);
		}
	}
}
