// Token AI stages use the paid Claude Messages API (ANTHROPIC_API_KEY, server-side only).
exports.create = (root, worker) => ({
	provider: async () => worker.LEXICAL_AI_PROVIDER,
	call: (kind, input) => worker.runLexicalClaude(root, kind, input),
});
