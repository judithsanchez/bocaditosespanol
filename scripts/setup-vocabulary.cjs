#!/usr/bin/env node
const { mkdir, readFile, writeFile } = require('node:fs/promises');
const { createHash } = require('node:crypto');
const { resolve } = require('node:path');
const manifests = ['elelex', 'efllex'].map((name) =>
	require(`../lib/contracts/providers/${name}/upstream.json`),
);
const folder = resolve(__dirname, '../logs/vocabulary');

const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
(async () => {
	for (const manifest of manifests) {
		const name = manifest.adapterVersion.startsWith('efllex') ? 'EFLLex' : 'ELELex';
		const file = resolve(folder, `${name}.tsv`);
		let installed = false;
		try {
			if (hash(await readFile(file)) !== manifest.sha256)
				throw new Error('EXISTING_DATASET_MISMATCH');
			installed = true;
		} catch (e) {
			if (e.code !== 'ENOENT') throw e;
		}
		await mkdir(folder, { recursive: true });
		if (!installed) {
			const response = await fetch(manifest.sourceUrl, {
				signal: AbortSignal.timeout(30000),
				credentials: 'omit',
			});
			if (!response.ok) throw new Error('DOWNLOAD_FAILED');
			const bytes = Buffer.from(await response.arrayBuffer());
			if (hash(bytes) !== manifest.sha256) throw new Error('CHECKSUM_MISMATCH');
			await writeFile(file, bytes, { flag: 'wx' });
		}
		await writeFile(
			resolve(folder, `${name}-README.txt`),
			`${name} / CEFRLex — CENTAL, UCLouvain\n${manifest.sourceUrl}\nSHA256 ${manifest.sha256}\n${manifest.license}: ${manifest.licenseUrl}\nUnmodified public source. Application selects lemma/POS measurements; no assigned learner level. No song data.\n`,
		);
		console.log(`${name} dataset verified; local source lookups need no network or AI calls.`);
	}
})().catch(() => {
	console.error(
		'Vocabulary setup failed: check network, checksum or existing file. Existing data was not replaced.',
	);
	process.exitCode = 1;
});
