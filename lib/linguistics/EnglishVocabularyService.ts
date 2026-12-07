import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import manifest from '../contracts/providers/efllex/upstream.json';
import { EFLLEX_COLUMNS as columns } from '../contracts/providers/efllex/raw/columns';
import { efllexRowSchema } from '../contracts/providers/efllex/raw/row';
import {
	englishProxyReportSchema,
	type EnglishProxyReport,
} from '../contracts/vocabulary/english-proxy-report';
import type { EnglishProxy } from '../contracts/vocabulary/english-proxy';
import { vocabularyDistributionSchema } from '../contracts/vocabulary/distribution';
import type { VocabularyTarget } from '../contracts/vocabulary/target';
import type { DictionaryEvidence } from '../contracts/providers/kaikki/report';
import { lexicalKey } from '../contracts/shared/lexical-key';
import { ElelexService } from './ElelexService';

// Restrict candidates to unambiguous content-word Penn tags. Other tags are not guessed.
const pos: Record<string, string> = {
	NN: 'NOUN',
	NNS: 'NOUN',
	VB: 'VERB',
	VBD: 'VERB',
	VBG: 'VERB',
	VBN: 'VERB',
	VBP: 'VERB',
	VBZ: 'VERB',
	JJ: 'ADJECTIVE',
	JJR: 'ADJECTIVE',
	JJS: 'ADJECTIVE',
	RB: 'ADVERB',
	RBR: 'ADVERB',
	RBS: 'ADVERB',
};
type Row = Pick<EnglishProxy, 'sourceRow' | 'nativeTag' | 'distribution'>;
const key = (word: string, part: string) => JSON.stringify([lexicalKey(word), part]);
const cells = (line: string) =>
	line
		.split('\t')
		.map((c) => (c.startsWith('"') && c.endsWith('"') ? c.slice(1, -1).replace(/""/g, '"') : c));
export class EnglishVocabularyService {
	private loaded?: Promise<{
		index: Map<string, Row[]> | null;
		reason: EnglishProxyReport['reason'];
	}>;
	constructor(
		private readonly spanish: ElelexService,
		private readonly file: string,
	) {}
	clear() {
		this.spanish.clear();
		this.loaded = undefined;
	}
	private async load() {
		try {
			const bytes = await readFile(this.file);
			if (createHash('sha256').update(bytes).digest('hex') !== manifest.sha256)
				return { index: null, reason: 'CHECKSUM_MISMATCH' as const };
			const lines = bytes
				.toString('utf8')
				.replace(/^\uFEFF/, '')
				.split(/\r?\n/);
			if (JSON.stringify(cells(lines.shift() || '')) !== JSON.stringify(columns))
				return { index: null, reason: 'INVALID_DATASET' as const };
			const index = new Map<string, Row[]>();
			for (const [i, line] of lines.entries()) {
				if (!line.trim()) continue;
				const r = efllexRowSchema.parse(cells(line));
				const part = pos[r.tag];
				if (!part) continue;
				const distribution = vocabularyDistributionSchema.parse(
					Object.fromEntries(
						['A1', 'A2', 'B1', 'B2', 'C1', 'total'].map((level, n) => [
							level,
							{ normalizedFrequency: r.values[n], documentCount: r.values[n + 6] },
						]),
					),
				);
				const k = key(r.word, part);
				const rows = index.get(k) || [];
				rows.push({ sourceRow: i + 2, nativeTag: r.tag, distribution });
				index.set(k, rows);
			}
			return { index, reason: null };
		} catch (e) {
			return {
				index: null,
				reason:
					(e as NodeJS.ErrnoException).code === 'ENOENT'
						? ('NOT_INSTALLED' as const)
						: (e as NodeJS.ErrnoException).code
							? ('READ_FAILED' as const)
							: ('INVALID_DATASET' as const),
			};
		}
	}
	/** Content words seen in at least `minDocuments` textbooks; null when EFLLex is unavailable. */
	async commonWords(minDocuments: number) {
		this.loaded ??= this.load();
		const { index } = await this.loaded;
		if (!index) return null;
		const words = new Set<string>();
		for (const [k, rows] of index)
			if (rows.some((r) => r.distribution.total.documentCount >= minDocuments))
				words.add(JSON.parse(k)[0]);
		return words;
	}
	async analyze(targets: VocabularyTarget[], dictionary: DictionaryEvidence | null = null) {
		const report = await this.spanish.analyze(targets);
		const missing = report.entries.filter((e) => e.state === 'NOT_FOUND');
		if (!missing.length) return report;
		this.loaded ??= this.load();
		const { index, reason } = await this.loaded;
		const entries = missing.map((target) => {
			const candidates: EnglishProxy[] = [];
			if (index)
				for (const lookup of dictionary?.lookups || [])
					for (const entry of lookup.entries) {
						if (
							lexicalKey(entry.word) !== target.lemma ||
							entry.partOfSpeech !== target.partOfSpeech
						)
							continue;
						for (const sense of entry.senses) {
							if (sense.kind !== 'LEXICAL_GLOSS') continue;
							for (const sourceGloss of sense.englishGlosses) {
								// Whole gloss only. No synonym splitting, definition fragments or translation guessing.
								const englishLemma = lexicalKey(sourceGloss);
								for (const row of index.get(key(englishLemma, target.partOfSpeech)) || [])
									candidates.push({
										...row,
										englishLemma,
										dictionaryEntryKey: entry.key,
										dictionarySenseKey: sense.key,
										sourceGloss,
										matchMethod: 'EXACT_WHOLE_GLOSS_POS',
										status: 'CANDIDATE',
									});
							}
						}
					}
			const unique = [
				...new Map(
					candidates.map((c) => [
						JSON.stringify([
							c.dictionaryEntryKey,
							c.dictionarySenseKey,
							c.englishLemma,
							c.sourceRow,
						]),
						c,
					]),
				).values(),
			];
			return {
				lemma: target.lemma,
				partOfSpeech: target.partOfSpeech,
				state: !index ? 'SOURCE_UNAVAILABLE' : unique.length ? 'FOUND' : 'NO_MATCH',
				candidates: unique,
			};
		});
		const englishFallback = englishProxyReportSchema.parse({
			source: 'EFLLEX',
			language: 'en',
			method: 'ENGLISH_PROXY_CANDIDATES',
			adapterVersion: manifest.adapterVersion,
			sourceUrl: manifest.sourceUrl,
			sha256: manifest.sha256,
			license: manifest.license,
			licenseUrl: manifest.licenseUrl,
			evaluatedAt: new Date().toISOString(),
			state: index ? 'AVAILABLE' : 'UNAVAILABLE',
			reason,
			entries,
		});
		return { ...report, englishFallback };
	}
}
