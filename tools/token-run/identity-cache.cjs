const { digest } = require('./store.cjs');
exports.key = (prompt, item) =>
	digest({
		kind: 'contextual-identity-v1',
		prompt,
		writtenForm: item.writtenForm,
		contexts: item.contexts.map((c) => ({
			text: c.text,
			occurrences: c.occurrences.map((o) => ({ surface: o.surface, start: o.start, end: o.end })),
		})),
	});
exports.rebind = (row, item) => ({
	...row,
	itemId: item.itemId,
	occurrences: row.occurrences.map((o, i) => ({
		...o,
		occurrenceId: item.contexts.flatMap((c) => c.occurrences)[i]?.occurrenceId,
	})),
});
