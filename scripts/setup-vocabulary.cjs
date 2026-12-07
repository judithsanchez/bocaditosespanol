#!/usr/bin/env node
const { mkdir, readFile, writeFile } = require('node:fs/promises');
const { createHash } = require('node:crypto');
const { resolve } = require('node:path');
const { spawn } = require('node:child_process');
const readline = require('node:readline');
const cognet = require('../lib/contracts/providers/cognet/upstream.json');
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
	await setupCognet();
})().catch(() => {
	console.error(
		'Vocabulary setup failed: check network, checksum or existing file. Existing data was not replaced.',
	);
	process.exitCode = 1;
});

/** Keeps only the Spanish–English rows of the pinned CogNet zip (needs the system `unzip`). */
async function setupCognet() {
	const file = resolve(folder, 'CogNet-spa-eng.tsv');
	try {
		if (hash(await readFile(file)) !== cognet.extractedSha256)
			throw new Error('EXISTING_DATASET_MISMATCH');
		console.log('CogNet dataset verified; local source lookups need no network or AI calls.');
		return;
	} catch (e) {
		if (e.code !== 'ENOENT') throw e;
	}
	const zip = resolve(folder, 'CogNet-v2.0.zip');
	let bytes;
	try {
		bytes = await readFile(zip);
	} catch (e) {
		if (e.code !== 'ENOENT') throw e;
		const response = await fetch(cognet.sourceUrl, {
			signal: AbortSignal.timeout(300000),
			credentials: 'omit',
		});
		if (!response.ok) throw new Error('DOWNLOAD_FAILED');
		bytes = Buffer.from(await response.arrayBuffer());
	}
	if (hash(bytes) !== cognet.sha256) throw new Error('CHECKSUM_MISMATCH');
	await writeFile(zip, bytes);
	const unzip = spawn('unzip', ['-p', zip, 'CogNet-v2.0.tsv'], {
		stdio: ['ignore', 'pipe', 'ignore'],
	});
	const rows = [];
	for await (const line of readline.createInterface({ input: unzip.stdout, crlfDelay: Infinity })) {
		const [, a, , b] = line.split('\t');
		if ((a === 'spa' && b === 'eng') || (a === 'eng' && b === 'spa')) rows.push(line + '\n');
	}
	const extracted = Buffer.from(rows.join(''));
	if (hash(extracted) !== cognet.extractedSha256) throw new Error('CHECKSUM_MISMATCH');
	await writeFile(file, extracted, { flag: 'wx' });
	await writeFile(
		resolve(folder, 'CogNet-README.txt'),
		`CogNet v2.0 — Batsuren, Bella and Giunchiglia\n${cognet.sourceUrl}\nZip SHA256 ${cognet.sha256}\nSpanish–English rows SHA256 ${cognet.extractedSha256}\n${cognet.license}: ${cognet.licenseUrl}\nUnmodified rows of the public source, filtered to Spanish–English pairs. No song data.\n`,
	);
	console.log('CogNet dataset verified; local source lookups need no network or AI calls.');
}
