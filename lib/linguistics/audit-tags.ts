import { createReadStream } from 'node:fs';
import { createHash } from 'node:crypto';
import { createInterface } from 'node:readline';
import { unimorphKnownTagSchema } from '../contracts/providers/unimorph/tags';
import { unimorphRowSchema } from '../contracts/providers/unimorph/raw/row';
import { normalizeComponent } from './grammar';
import { UNIMORPH_SHA256 } from './adapters';

/** Counts only: never exports dictionary words or song-bearing payloads. */
export async function auditUnimorphTags(path: string) {
	const hash = createHash('sha256');
	const stream = createReadStream(path);
	stream.on('data', (chunk) => hash.update(chunk));
	const reader = createInterface({ input: stream, crlfDelay: Infinity });
	const bundles = new Map<string, number>();
	let rows = 0,
		invalidRows = 0;
	for await (const line of reader) {
		if (!line) continue;
		rows++;
		const row = unimorphRowSchema.safeParse(line.split('\t'));
		if (!row.success) {
			invalidRows++;
			continue;
		}
		const native = row.data[2];
		bundles.set(native, (bundles.get(native) || 0) + 1);
	}
	if (hash.digest('hex') !== UNIMORPH_SHA256) throw new Error('DATASET_CHECKSUM_MISMATCH');
	const tags = new Set<string>(),
		unknown = new Set<string>(),
		unresolved = new Map<string, number>();
	let mappedBundles = 0,
		cleanBundles = 0,
		mappedRows = 0,
		cleanRows = 0;
	for (const [bundle, count] of bundles) {
		const features = bundle.split(';');
		for (const tag of features) {
			tags.add(tag);
			if (!unimorphKnownTagSchema.safeParse(tag).success) unknown.add(tag);
		}
		const result = normalizeComponent('audit-lemma', features, 'UNIMORPH');
		if (result) {
			mappedBundles++;
			mappedRows += count;
		}
		if (result && !result.unmappedTags.length) {
			cleanBundles++;
			cleanRows += count;
		}
		for (const tag of new Set(result?.unmappedTags || features))
			unresolved.set(tag, (unresolved.get(tag) || 0) + count);
	}
	return {
		rows,
		invalidRows,
		distinctBundles: bundles.size,
		distinctTags: tags.size,
		mappedBundles,
		mappedRows,
		cleanBundles,
		cleanRows,
		unknownTags: [...unknown].sort(),
		unresolvedTags: Object.fromEntries([...unresolved].sort()),
	};
}
