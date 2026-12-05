#!/usr/bin/env node
const { mkdir, writeFile, readFile, rename, unlink } = require('node:fs/promises');
const { createHash } = require('node:crypto');
const { resolve } = require('node:path');
const revision = 'b9655efb0e5ce0f99809badaa7f4e93017ab8430';
const expected = '7a165d4b44eb078d23964f3eee3813f5140c5df0ffab0143c806c562e67f8771';
const directory = resolve(__dirname, '../logs/morphology');
const file = resolve(directory, 'unimorph-spa.tsv');
const hash = (data) => createHash('sha256').update(data).digest('hex');
(async () => {
	try {
		if (hash(await readFile(file)) === expected) {
			console.log('Pinned UniMorph Spanish dataset already verified.');
			return;
		}
	} catch (error) {
		if (error.code !== 'ENOENT') throw error;
	}
	const response = await fetch(`https://raw.githubusercontent.com/unimorph/spa/${revision}/spa`, {
		signal: AbortSignal.timeout(120000),
	});
	if (!response.ok) throw new Error('DOWNLOAD_FAILED');
	const bytes = Buffer.from(await response.arrayBuffer());
	if (hash(bytes) !== expected) throw new Error('CHECKSUM_MISMATCH');
	await mkdir(directory, { recursive: true });
	// Never overwrite an existing unexpected dataset silently.
	try {
		await readFile(file);
		throw new Error('EXISTING_DATASET_MISMATCH');
	} catch (error) {
		if (error.code !== 'ENOENT') throw error;
	}
	await writeFile(file + '.download', bytes, { flag: 'wx' });
	await rename(file + '.download', file);
	await writeFile(
		resolve(directory, 'README.txt'),
		`UniMorph Spanish ${revision}\nSHA256 ${expected}\nSource: https://github.com/unimorph/spa\nWiktionary-derived; CC BY-SA 3.0: https://creativecommons.org/licenses/by-sa/3.0/\nPublic source dataset only; no song input or results stored here.\n`,
	);
	console.log(
		`Verified UniMorph Spanish dataset (${bytes.length} bytes). License: CC BY-SA 3.0. No song data saved.`,
	);
})().catch(() => {
	console.error(
		'Morphology setup failed. Check network, checksum or an existing local dataset; no source data was logged.',
	);
	process.exitCode = 1;
});
