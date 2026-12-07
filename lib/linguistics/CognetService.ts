import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import manifest from '../contracts/providers/cognet/upstream.json';
import { cognetRowSchema } from '../contracts/providers/cognet/raw/row';
import { lexicalKey } from '../contracts/shared/lexical-key';

const partOfSpeech = { n: 'NOUN', v: 'VERB', a: 'ADJECTIVE', s: 'ADJECTIVE', r: 'ADVERB' } as const;
const key = (lemma: string, pos: string) => JSON.stringify([lexicalKey(lemma), pos]);

/** English words CogNet records as cognates of a Spanish lemma with the same part of speech. */
export class CognetService {
	private loaded?: Promise<Map<string, Set<string>> | null>;
	constructor(private readonly file: string) {}
	private async load() {
		try {
			const bytes = await readFile(this.file);
			if (createHash('sha256').update(bytes).digest('hex') !== manifest.extractedSha256)
				return null;
			const index = new Map<string, Set<string>>();
			for (const line of bytes.toString('utf8').split('\n')) {
				if (!line) continue;
				const row = cognetRowSchema.parse(line.split('\t'));
				if (!row.wordnetPos) continue; // no part of speech to match
				const k = key(row.spanish.replace(/_/g, ' '), partOfSpeech[row.wordnetPos]);
				const words = index.get(k) ?? new Set<string>();
				words.add(row.english.replace(/_/g, ' ').toLowerCase());
				index.set(k, words);
			}
			return index;
		} catch {
			return null;
		}
	}
	/** Null when the dataset is missing or does not match the pinned checksum. */
	async lookup() {
		this.loaded ??= this.load();
		const index = await this.loaded;
		if (!index) return null;
		const english = new Set([...index.values()].flatMap((words) => [...words]));
		return {
			cognates: (lemma: string, pos: string) => index.get(key(lemma, pos)) ?? new Set<string>(),
			/** Every English word in the Spanish–English pairs: real English, not a repeated gloss. */
			english,
		};
	}
}
