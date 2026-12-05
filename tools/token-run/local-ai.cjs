const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const { runCodex } = require('../lexical-ai/codex-identity.cjs');
const exec = promisify(execFile);
const model = 'gpt-6.2-astra';
const provider = 'Codex GPT 6.2 Astra low';
exports.provider = async () => {
	await exec('codex', ['login', 'status'], { timeout: 10000 });
	return provider;
};
exports.call = async (input, prompt, schema, validate) => ({
	...(await runCodex(input, prompt, schema, validate, model)),
	provider,
});
