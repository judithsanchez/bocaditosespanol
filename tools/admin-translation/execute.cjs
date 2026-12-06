const { zodOutputFormat } = require('@anthropic-ai/sdk/helpers/zod');
const { runCodex } = require('../lexical-ai/codex-identity.cjs');
// Caller supplies the already saved source: never refetch lyrics during processing.
exports.translateSavedSource = async (root, worker, source) => {
	worker.requireLocalAdminRuntime(root);
	const prepared = worker.prepareSavedSource(source);
	const response = await runCodex(
		prepared.input,
		worker.TRANSLATION_PROMPT,
		zodOutputFormat(worker.translationOutputSchema).schema,
		worker.validateTranslationOutput,
		'gpt-6.2-astra',
	);
	return worker.save(root, prepared, response);
};

// Runtime comes only from server configuration, never a browser request field.
exports.translateSong = async (root, worker, input, savedSource) => {
	const runtime = worker.adminRuntimeSchema.parse({
		APP_ENV: process.env.APP_ENV,
		APP_MODE: process.env.APP_MODE,
	});
	if (runtime.APP_ENV === 'dev' && runtime.APP_MODE === 'admin') {
		if (!savedSource) throw Error('ADMIN_TRANSLATION_SOURCE_REQUIRED');
		return exports.translateSavedSource(root, worker, savedSource);
	}
	return worker.translateUser(input);
};
