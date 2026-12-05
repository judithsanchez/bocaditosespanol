import { MemoryWorkCache } from '../MemoryWorkCache';
import { deferred } from './fixtures';

describe('bounded session-only work reuse', () => {
	test('joins concurrent work and returns independent result copies', async () => {
		const cache = new MemoryWorkCache<{ value: number }>(),
			gate = deferred<void>();
		let calls = 0;
		const work = async () => {
			calls++;
			await gate.promise;
			return { value: 1 };
		};
		const a = cache.run('same', work),
			b = cache.run('same', work);
		gate.resolve();
		const [one, two] = await Promise.all([a, b]);
		one.value = 8;
		expect(calls).toBe(1);
		expect(two.value).toBe(1);
		expect(cache.get('same')).toEqual({ value: 1 });
		const cached = await cache.run('same', work);
		cached.value = 9;
		expect(calls).toBe(1);
		expect(cache.get('same')).toEqual({ value: 1 });
	});
	test('bounds entry count and bytes, evicts least-recently used entries and skips oversized results', async () => {
		const cache = new MemoryWorkCache<string>({ maxEntries: 2, maxBytes: 12, maxInFlight: 2 });
		await cache.run('a', async () => 'aa');
		await cache.run('b', async () => 'bb');
		cache.get('a');
		await cache.run('c', async () => 'cc');
		expect(cache.get('b')).toBeUndefined();
		expect(cache.size).toBe(2);
		expect(cache.retainedBytes).toBeLessThanOrEqual(12);
		await cache.run('a', async () => 'x'.repeat(20), { fresh: true });
		expect(cache.get('a')).toBeUndefined();
		cache.clear();
		expect(cache.size).toBe(0);
		expect(cache.retainedBytes).toBe(0);
	});
	test('sanitizes work errors and permits a later retry', async () => {
		const cache = new MemoryWorkCache<number>();
		await expect(
			cache.run('a', async () => {
				throw new Error('synthetic secret payload');
			}),
		).rejects.toThrow(/^WORK_FAILED$/);
		expect(cache.get('a')).toBeUndefined();
		expect(await cache.run('a', async () => 1)).toBe(1);
	});
	test('cancelling one waiter preserves another waiter on shared work', async () => {
		const cache = new MemoryWorkCache<number>(),
			gate = deferred<void>(),
			abort = new AbortController();
		const a = cache.run(
			'same',
			async () => {
				await gate.promise;
				return 1;
			},
			{ signal: abort.signal },
		);
		const b = cache.run('same', async () => 99);
		const cancelled = expect(a).rejects.toThrow('CANCELLED');
		abort.abort();
		gate.resolve();
		await cancelled;
		expect(await b).toBe(1);
	});
	test('an older completion cannot overwrite a newer fresh result', async () => {
		const cache = new MemoryWorkCache<number>(),
			oldGate = deferred<void>(),
			newGate = deferred<void>();
		const old = cache.run('a', async () => {
			await oldGate.promise;
			return 1;
		});
		const fresh = cache.run(
			'a',
			async () => {
				await newGate.promise;
				return 2;
			},
			{ fresh: true },
		);
		newGate.resolve();
		expect(await fresh).toBe(2);
		oldGate.resolve();
		expect(await old).toBe(1);
		expect(cache.get('a')).toBe(2);
	});
	test('clearing cancels waiters but still counts non-cooperating underlying work against concurrency', async () => {
		const cache = new MemoryWorkCache<number>({ maxEntries: 1, maxBytes: 100, maxInFlight: 1 });
		const gate = deferred<void>(),
			started = deferred<void>();
		const active = cache.run('a', async () => {
			started.resolve();
			await gate.promise;
			return 1;
		});
		await started.promise;
		const cancelled = expect(active).rejects.toThrow('CANCELLED');
		cache.clear();
		await cancelled;
		await expect(cache.run('b', async () => 2)).rejects.toThrow('BUSY');
		gate.resolve();
		await new Promise<void>((done) => setImmediate(done));
		expect(cache.get('a')).toBeUndefined();
		expect(await cache.run('b', async () => 2)).toBe(2);
	});
	test('rejects invalid limits and cancellation before starting work', async () => {
		expect(() => new MemoryWorkCache({ maxEntries: 0, maxBytes: 1, maxInFlight: 1 })).toThrow(
			'INVALID_POLICY',
		);
		const cache = new MemoryWorkCache<number>(),
			abort = new AbortController();
		abort.abort();
		let calls = 0;
		await expect(cache.run('a', async () => ++calls, { signal: abort.signal })).rejects.toThrow(
			'CANCELLED',
		);
		expect(calls).toBe(0);
	});
});
