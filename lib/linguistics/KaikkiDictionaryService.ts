// Adopted lexical evidence provider. No accepted dictionary or Prisma writes.
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { partOfSpeechSchema } from '../contracts/grammar/part-of-speech';
import {
	dictionaryEvidenceEntrySchema,
	type DictionaryEvidenceEntry,
} from '../contracts/providers/kaikki/entry';
import {
	dictionaryEvidenceLookupSchema,
	type DictionaryEvidenceLookup,
} from '../contracts/providers/kaikki/lookup';
import {
	dictionaryEvidenceSchema,
	type DictionaryEvidence,
} from '../contracts/providers/kaikki/report';

import { lookupWordSchema } from '../contracts/providers/kaikki/lookup-word';
import { rawEntry } from '../contracts/providers/kaikki/raw/entry';
export { lookupWordSchema } from '../contracts/providers/kaikki/lookup-word';

const posMap: Record<string, z.infer<typeof partOfSpeechSchema>> = {
	noun: 'NOUN',
	name: 'NOUN',
	verb: 'VERB',
	adj: 'ADJECTIVE',
	adv: 'ADVERB',
	pron: 'PRONOUN',
	det: 'DETERMINER',
	article: 'ARTICLE',
	prep: 'PREPOSITION',
	conj: 'CONJUNCTION',
	intj: 'INTERJECTION',
	num: 'NUMERAL',
};
export function kaikkiUrl(word: string): string {
	lookupWordSchema.parse(word);
	const chars = Array.from(word.normalize('NFC'));
	return `https://kaikki.org/dictionary/Spanish/meaning/${encodeURIComponent(chars[0])}/${encodeURIComponent(chars.slice(0, 2).join(''))}/${encodeURIComponent(word.normalize('NFC'))}.jsonl`;
}
const empty = (
	word: string,
	state: DictionaryEvidenceLookup['state'],
	reason: DictionaryEvidenceLookup['reason'],
): DictionaryEvidenceLookup => ({
	word,
	state,
	reason,
	entries: [],
	invalidRecords: 0,
	provenance: null,
	failure: null,
});

export function parseKaikki(
	word: string,
	body: string,
	retrievedAt: string,
): DictionaryEvidenceLookup {
	const sha256 = createHash('sha256').update(body).digest('hex');
	const entries: DictionaryEvidenceEntry[] = [];
	let invalidRecords = 0;
	const lines = body.split('\n').filter((line) => line.trim());
	if (lines.length > 1000) throw new Error('TOO_MANY_RECORDS');
	for (const [index, line] of lines.entries()) {
		try {
			const e = rawEntry.parse(JSON.parse(line));
			if (e.word.normalize('NFC') !== word.normalize('NFC')) throw new Error('FOREIGN_WORD');
			const key = `${sha256}:${index}`;
			entries.push(
				dictionaryEvidenceEntrySchema.parse({
					key,
					word: e.word,
					nativePos: e.pos,
					partOfSpeech: Object.hasOwn(posMap, e.pos) ? posMap[e.pos] : null,
					etymologyNumber: e.etymology_number === undefined ? null : String(e.etymology_number),
					senses: e.senses.map((s, i) => ({
						key: `${key}:${i}`,
						sourceSenseIds:
							s.senseid === undefined
								? []
								: typeof s.senseid === 'string'
									? [s.senseid]
									: s.senseid,
						kind:
							s.form_of.length ||
							s.alt_of.length ||
							s.tags.some((t) => t === 'form-of' || t === 'alt-of')
								? 'FORM_REFERENCE'
								: s.glosses.length
									? 'LEXICAL_GLOSS'
									: 'NO_GLOSS',
						englishGlosses: s.glosses,
						tags: s.tags,
						rawTags: s.raw_tags,
						topics: s.topics,
						references: [
							...s.form_of.map((r) => ({ ...r, kind: 'FORM_OF' as const })),
							...s.alt_of.map((r) => ({ ...r, kind: 'ALT_OF' as const })),
						].map((r) => ({
							kind: r.kind,
							word: r.word,
							extra: r.extra ?? null,
							lookupAllowed: lookupWordSchema.safeParse(r.word).success,
						})),
					})),
					forms: e.forms.map((f) => ({ form: f.form, tags: f.tags, rawTags: f.raw_tags })),
				}),
			);
		} catch {
			invalidRecords++;
		}
	}
	return dictionaryEvidenceLookupSchema.parse({
		word,
		state: entries.length ? (invalidRecords ? 'PARTIAL' : 'FOUND') : 'FAILED',
		reason: invalidRecords ? 'INVALID_RECORDS' : entries.length ? null : 'NO_SPANISH_RECORDS',
		entries,
		invalidRecords,
		provenance: {
			url: kaikkiUrl(word),
			wiktionaryUrl: `https://en.wiktionary.org/wiki/${encodeURIComponent(word)}#Spanish`,
			retrievedAt,
			sha256,
		},
	});
}

async function boundedText(response: Response): Promise<string> {
	if (!response.body) throw new Error('EMPTY_BODY');
	const reader = response.body.getReader(),
		decoder = new TextDecoder();
	let size = 0,
		body = '';
	try {
		for (;;) {
			const { done, value } = await reader.read();
			if (done) break;
			size += value.byteLength;
			if (size > 2_000_000) throw new Error('OVERSIZED_BODY');
			body += decoder.decode(value, { stream: true });
		}
		return body + decoder.decode();
	} finally {
		await reader.cancel();
	}
}

export class KaikkiDictionaryService {
	private cache = new Map<string, DictionaryEvidenceLookup>();
	private retryAt = new Map<string, number>();
	private pending: Promise<void> = Promise.resolve();
	private generation = 0;
	private progress = { running: false, completed: 0, total: 0, requested: 0, reused: 0 };
	constructor(
		private fetcher: typeof fetch = fetch,
		private now: () => number = Date.now,
	) {}

	restore(value: unknown) {
		const rows = z.array(dictionaryEvidenceLookupSchema).max(1200).parse(value);
		for (const row of rows)
			if (
				row.state === 'FOUND' &&
				row.provenance &&
				this.now() - Date.parse(row.provenance.retrievedAt) < 7 * 86400000
			)
				this.cache.set(row.word, row);
	}
	snapshot() {
		return [...this.cache.values()].filter((r) => r.state === 'FOUND');
	}

	clear() {
		this.generation++;
		this.cache.clear();
		this.retryAt.clear();
		this.progress = { running: false, completed: 0, total: 0, requested: 0, reused: 0 };
	}
	status() {
		return { ...this.progress };
	}
	analyze(words: string[]): Promise<DictionaryEvidence> {
		const seeds = z.array(z.string().min(1).max(200)).max(1000).parse(words);
		const generation = this.generation;
		const result = this.pending.then(() => this.run(seeds, generation));
		this.pending = result.then(
			() => undefined,
			() => undefined,
		);
		return result;
	}
	private async lookup(word: string): Promise<DictionaryEvidenceLookup> {
		if (!lookupWordSchema.safeParse(word).success)
			return empty(word, 'SKIPPED', 'UNSUPPORTED_LOOKUP');
		try {
			const response = await this.fetcher(kaikkiUrl(word), {
				signal: AbortSignal.timeout(15000),
				redirect: 'error',
				credentials: 'omit',
			});
			if (response.status === 404) {
				await response.body?.cancel();
				return empty(word, 'NOT_FOUND', 'NOT_IN_SAMPLE');
			}
			if (!response.ok) {
				await response.body?.cancel();
				const retry = response.headers.get('retry-after');
				const delay =
					retry === null
						? null
						: /^\d+$/.test(retry)
							? Number(retry) * 1000
							: Math.max(0, Date.parse(retry) - this.now());
				return {
					...empty(word, 'FAILED', response.status === 429 ? 'RATE_LIMITED' : 'HTTP_ERROR'),
					failure: {
						httpStatus: response.status,
						retryAfterMs: delay !== null && Number.isSafeInteger(delay) ? delay : null,
					},
				};
			}
			return parseKaikki(word, await boundedText(response), new Date().toISOString());
		} catch (error) {
			const e = error as { name?: string; message?: string; cause?: { code?: string } };
			const timeout =
				e.name === 'TimeoutError' ||
				['ETIMEDOUT', 'UND_ERR_CONNECT_TIMEOUT'].includes(e.cause?.code ?? '');
			return empty(
				word,
				'FAILED',
				e.message === 'OVERSIZED_BODY'
					? 'RESPONSE_TOO_LARGE'
					: timeout
						? 'CONNECTION_TIMEOUT'
						: 'NETWORK_ERROR',
			);
		}
	}
	private async run(words: string[], generation: number): Promise<DictionaryEvidence> {
		if (generation !== this.generation) throw new Error('DICTIONARY_CLEARED');
		const seedWords = [...new Set(words.map((w) => w.normalize('NFC')))].sort((a, b) =>
			a.localeCompare(b, 'es'),
		);
		const current = new Map<string, DictionaryEvidenceLookup>();
		let requested = 0,
			reused = 0;
		let frontier = seedWords;
		this.progress = {
			running: true,
			completed: 0,
			total: frontier.length,
			requested: 0,
			reused: 0,
		};
		try {
			// At most three relation hops; visited words prevent cycles. Never request more than 600 distinct words.
			for (let depth = 0; depth <= 3 && frontier.length; depth++) {
				if (generation !== this.generation) throw new Error('DICTIONARY_CLEARED');
				const batch = frontier
					.filter((w) => !current.has(w))
					.slice(0, Math.max(0, 600 - current.size));
				let cursor = 0;
				await Promise.all(
					[0, 1].map(async () => {
						while (cursor < batch.length) {
							if (generation !== this.generation) throw new Error('DICTIONARY_CLEARED');
							const word = batch[cursor++];
							let result = this.cache.get(word);
							if (result?.state === 'FAILED' && this.now() >= (this.retryAt.get(word) ?? 0)) {
								this.cache.delete(word);
								this.retryAt.delete(word);
								result = undefined;
							}
							if (result) reused++;
							else {
								if (lookupWordSchema.safeParse(word).success) requested++;
								result = await this.lookup(word);
								if (generation !== this.generation) throw new Error('DICTIONARY_CLEARED');
								this.cache.set(word, result);
								if (result.state === 'FAILED')
									this.retryAt.set(
										word,
										this.now() + Math.max(30_000, result.failure?.retryAfterMs ?? 0),
									);
								else this.retryAt.delete(word);
								if (this.cache.size > 1200) {
									const oldest = this.cache.keys().next().value!;
									this.cache.delete(oldest);
									this.retryAt.delete(oldest);
								}
								// Gentle pacing for public static sample files, no automatic retries.
								if (lookupWordSchema.safeParse(word).success)
									await new Promise((resolve) => setTimeout(resolve, 200));
							}
							if (generation !== this.generation) throw new Error('DICTIONARY_CLEARED');
							current.set(word, structuredClone(result));
							this.progress = {
								running: true,
								completed: current.size,
								total: this.progress.total,
								requested,
								reused,
							};
						}
					}),
				);
				frontier = [
					...new Set(
						batch.flatMap((w) =>
							current
								.get(w)!
								.entries.flatMap((e) =>
									e.senses.flatMap((s) =>
										s.references.filter((r) => r.lookupAllowed).map((r) => r.word.normalize('NFC')),
									),
								),
						),
					),
				]
					.filter((w) => !current.has(w))
					.sort((a, b) => a.localeCompare(b, 'es'));
				this.progress.total =
					current.size + Math.min(frontier.length, Math.max(0, 600 - current.size));
			}
			if (generation !== this.generation) throw new Error('DICTIONARY_CLEARED');
			const lookups = [...current.values()].sort((a, b) => a.word.localeCompare(b.word, 'es'));
			const relations = lookups.flatMap((l) =>
				l.entries.flatMap((e) =>
					e.senses.flatMap((s) =>
						s.references.map((r) => {
							const target = current.get(r.word.normalize('NFC'));
							return {
								fromWord: l.word,
								entryKey: e.key,
								senseKey: s.key,
								kind: r.kind,
								target: r.word,
								state:
									!r.lookupAllowed || !target
										? 'NOT_FOLLOWED'
										: target.state === 'FOUND'
											? 'AVAILABLE'
											: target.state === 'PARTIAL'
												? 'PARTIAL'
												: target.state === 'NOT_FOUND'
													? 'NOT_FOUND'
													: target.state === 'SKIPPED'
														? 'NOT_FOLLOWED'
														: 'FAILED',
							};
						}),
					),
				),
			);
			return dictionaryEvidenceSchema.parse({
				mode: 'SOURCE_EVIDENCE',
				acceptedDictionaryWrites: 0,
				aiCalls: 0,
				adapterVersion: 'kaikki-v1',
				sourceKind: 'DEPRECATED_POSTPROCESSED_WORD_SAMPLES',
				attribution: {
					source: 'Kaikki / English Wiktionary',
					licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
					changes:
						'Selected fields and mapped POS; English glosses and source labels retained. No quotations, examples, media or etymology prose. No accepted translations.',
				},
				seedWords,
				unqueriedSeedWords: seedWords.filter((w) => !current.has(w)),
				lookups,
				relations,
				stats: {
					requested,
					reused,
					found: lookups.filter((l) => l.state === 'FOUND').length,
					partial: lookups.filter((l) => l.state === 'PARTIAL').length,
					notFound: lookups.filter((l) => l.state === 'NOT_FOUND').length,
					failed: lookups.filter((l) => l.state === 'FAILED').length,
					skipped: lookups.filter((l) => l.state === 'SKIPPED').length,
					entries: lookups.reduce((n, l) => n + l.entries.length, 0),
					lexicalSenses: lookups
						.flatMap((l) => l.entries)
						.flatMap((e) => e.senses)
						.filter((s) => s.kind === 'LEXICAL_GLOSS').length,
					referenceSenses: lookups
						.flatMap((l) => l.entries)
						.flatMap((e) => e.senses)
						.filter((s) => s.kind === 'FORM_REFERENCE').length,
					unsupportedPos: lookups.flatMap((l) => l.entries).filter((e) => !e.partOfSpeech).length,
				},
			});
		} finally {
			if (generation === this.generation) this.progress = { ...this.progress, running: false };
		}
	}
}
