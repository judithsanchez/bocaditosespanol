const { mkdir, readFile, writeFile, rename } = require('node:fs/promises');
const { join } = require('node:path');
const { createHash, randomUUID } = require('node:crypto');
exports.digest = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
exports.createStore = (directory) => ({
	async read(key) {
		try {
			return JSON.parse(await readFile(join(directory, key + '.json'), 'utf8'));
		} catch (e) {
			if (e.code === 'ENOENT' || e instanceof SyntaxError) return null;
			throw e;
		}
	},
	async write(key, value) {
		await mkdir(directory, { recursive: true, mode: 0o700 });
		const temp = join(directory, key + '.' + randomUUID() + '.tmp');
		await writeFile(temp, JSON.stringify(value), { mode: 0o600 });
		await rename(temp, join(directory, key + '.json'));
	},
});
