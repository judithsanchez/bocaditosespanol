import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { z } from 'zod';
import manifest from '../contracts/providers/elelex/upstream.json';
import { ELELEX_COLUMNS, elelexRowSchema } from '../contracts/providers/elelex/raw/row';
import { VOCABULARY_LEVELS } from '../contracts/vocabulary/distribution';
import {
	vocabularyEvidenceSchema,
	type VocabularyEvidence,
} from '../contracts/vocabulary/evidence';
import { vocabularyReportSchema, type VocabularyReport } from '../contracts/vocabulary/report';
import { vocabularyTargetSchema, type VocabularyTarget } from '../contracts/vocabulary/target';
import { lexicalKey } from '../contracts/shared/lexical-key';
import { elelexPartOfSpeech } from './elelex-tags';

export const vocabularyKey = (t: VocabularyTarget) => JSON.stringify([t.lemma, t.partOfSpeech]);
type Index = {
	entries: Map<string, VocabularyEvidence['rows']>;
	diagnostics: VocabularyReport['diagnostics'];
};

// The pinned export quotes each cell. TSV escapes embedded quotes by doubling them.
function cells(line: string): string[] {
	return line.split('\t').map((cell) => {
		if (!/^"(?:[^"]|"")*"$/.test(cell)) throw new Error('INVALID_CELL');
		return cell.slice(1, -1).replace(/""/g, '"');
	});
}
export function parseElelex(body: string): Index {
	const lines = body.replace(/^\uFEFF/, '').split(/\r?\n/);
	if (JSON.stringify(cells(lines.shift() ?? '')) !== JSON.stringify(ELELEX_COLUMNS))
		throw new Error('INVALID_HEADER');
	const entries: Index['entries'] = new Map();
	const unknown = new Map<string, number>();
	let rows = 0,
		invalidRows = 0;
	for (const [i, line] of lines.entries()) {
		if (!line.trim()) continue;
		rows++;
		try {
			const r = elelexRowSchema.parse(cells(line));
			const partOfSpeech = elelexPartOfSpeech(r[1]);
			if (!partOfSpeech) {
				unknown.set(r[1], (unknown.get(r[1]) ?? 0) + 1);
				continue;
			}
			const target = vocabularyTargetSchema.parse({ lemma: lexicalKey(r[0]), partOfSpeech });
			const key = vocabularyKey(target);
			const distribution = Object.fromEntries(
				VOCABULARY_LEVELS.map((l, n) => [
					l,
					{
						normalizedFrequency: r[n + 2],
						documentCount: r[n + 8],
					},
				]),
			);
			const row = {
				sourceRow: i + 2,
				nativeTag: r[1],
				distribution: {
					...distribution,
					total: { normalizedFrequency: r[7], documentCount: r[13] },
				},
			};
			// Validate the mapped contract, including dynamic distribution construction.
			const validated = vocabularyEvidenceSchema.parse({
				...target,
				scope: 'LEMMA_POS',
				state: 'FOUND',
				rows: [row],
			}).rows[0];
			const existing = entries.get(key) ?? [];
			existing.push(validated);
			entries.set(key, existing);
		} catch {
			invalidRows++;
		}
	}
	return {
		entries,
		diagnostics: {
			rows,
			invalidRows,
			unmappedTags: [...unknown]
				.sort(([a], [b]) => a.localeCompare(b))
				.map(([tag, rows]) => ({ tag, rows })),
		},
	};
}

export class ElelexService {
	private loaded?: Promise<{ index: Index | null; reason: VocabularyReport['reason'] }>;
	constructor(private readonly file: string) {}
	clear() {
		this.loaded = undefined;
	}
	private async load() {
		try {
			const bytes = await readFile(this.file);
			if (createHash('sha256').update(bytes).digest('hex') !== manifest.sha256)
				return { index: null, reason: 'CHECKSUM_MISMATCH' as const };
			try {
				return { index: parseElelex(bytes.toString('utf8')), reason: null };
			} catch {
				return { index: null, reason: 'INVALID_DATASET' as const };
			}
		} catch (e) {
			return {
				index: null,
				reason:
					(e as NodeJS.ErrnoException).code === 'ENOENT'
						? ('NOT_INSTALLED' as const)
						: ('READ_FAILED' as const),
			};
		}
	}
	async analyze(input: VocabularyTarget[]): Promise<VocabularyReport> {
		const targets = z.array(vocabularyTargetSchema).max(10000).parse(input);
		const unique = [...new Map(targets.map((t) => [vocabularyKey(t), t])).values()];
		this.loaded ??= this.load();
		const { index, reason } = await this.loaded;
		return vocabularyReportSchema.parse({
			source: 'ELELEX',
			language: 'es',
			method: 'SPANISH_LEARNING_MATERIAL_FREQUENCY',
			adapterVersion: manifest.adapterVersion,
			sourceUrl: manifest.sourceUrl,
			sha256: manifest.sha256,
			license: manifest.license,
			licenseUrl: manifest.licenseUrl,
			state: index ? 'AVAILABLE' : 'UNAVAILABLE',
			reason,
			evaluatedAt: new Date().toISOString(),
			diagnostics: index?.diagnostics ?? { rows: 0, invalidRows: 0, unmappedTags: [] },
			entries: unique.map((t) => {
				const rows = index?.entries.get(vocabularyKey(t)) ?? [];
				return {
					...t,
					scope: 'LEMMA_POS',
					rows,
					state: !index ? 'SOURCE_UNAVAILABLE' : rows.length ? 'FOUND' : 'NOT_FOUND',
				};
			}),
		});
	}
}
