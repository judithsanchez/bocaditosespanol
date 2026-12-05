let current;
const el = (tag, text, cls) => {
	const n = document.createElement(tag);
	if (text !== undefined) n.textContent = text;
	if (cls) n.className = cls;
	return n;
};
const names = {
	'claude-sonnet-5-5': 'Sonnet 5.5',
	'claude-opus-5-5': 'Opus 5.5',
	'gpt-6.1-sol': 'Codex · GPT 6.1 Sol',
};
function render() {
	const d = current;
	if (!d) return;
	document.getElementById('status').textContent =
		`${d.state} · ${d.input?.items.length ?? 0} words · ${d.input?.items.reduce((n, i) => n + i.contexts.reduce((k, c) => k + c.occurrences.length, 0), 0) ?? 0} occurrences${d.error ? ' · ' + d.error : ''}`;
	document.getElementById('prompt').textContent =
		(d.commit ? 'Committed revision: ' + d.commit + '\n\n' : '') + d.prompt;
	const metrics = document.getElementById('metrics');
	metrics.replaceChildren();
	for (const r of d.results) {
		const box = el('section', undefined, 'metric');
		box.append(el('h2', names[r.model]), el('p', r.state));
		if (r.durationMs !== undefined)
			box.append(
				el('strong', (r.durationMs / 1000).toFixed(2) + ' s'),
				el(
					'p',
					r.estimatedUsd == null
						? r.model === 'gpt-6.1-sol'
							? 'Subscription · USD unavailable'
							: 'Cost unavailable'
						: 'Estimated $' + r.estimatedUsd.toFixed(5),
				),
			);
		if (r.usage) box.append(el('small', `Tokens: ${r.usage.input} in / ${r.usage.output} out`));
		if (r.error) box.append(el('p', r.error, 'error'));
		metrics.append(box);
	}
	const host = document.getElementById('words');
	host.replaceChildren();
	const q = document.getElementById('search').value.trim().toLocaleLowerCase('es');
	for (const item of d.input?.items ?? []) {
		if (!item.writtenForm.includes(q)) continue;
		const article = el('article');
		article.append(el('h2', item.writtenForm));
		const contexts = el('div', undefined, 'contexts');
		for (const c of item.contexts) {
			const line = el('p');
			let cursor = 0;
			for (const o of [...c.occurrences].sort((a, b) => a.start - b.start)) {
				line.append(
					document.createTextNode(c.text.slice(cursor, o.start)),
					el('mark', c.text.slice(o.start, o.end)),
				);
				cursor = o.end;
			}
			line.append(document.createTextNode(c.text.slice(cursor)));
			contexts.append(line);
		}
		article.append(contexts);
		const grid = el('div', undefined, 'comparison');
		for (const r of d.results) {
			const cell = el('section');
			cell.append(el('h3', names[r.model]));
			const row = r.output?.items?.find((x) => x.itemId === item.itemId);
			if (!row) {
				cell.append(el('p', r.state));
				grid.append(cell);
				continue;
			}
			cell.append(el('span', row.outcome, 'pill'), el('p', row.explanation));
			for (const c of row.candidates ?? []) {
				const box = el('div', undefined, 'proposal');
				box.append(
					el('strong', c.standardForm + ' → ' + c.lemma),
					el('p', c.partOfSpeech + ' · ' + c.kind + (c.nameKind ? ' · ' + c.nameKind : '')),
					el('small', c.relation),
					el('p', c.explanation),
				);
				cell.append(box);
			}
			const details = el('details');
			details.append(el('summary', 'Per-occurrence decisions'));
			const occurrences = item.contexts.flatMap((c) =>
				c.occurrences.map((o) => ({ ...o, text: c.text })),
			);
			for (const o of row.occurrences ?? []) {
				const original = occurrences.find((x) => x.occurrenceId === o.occurrenceId);
				const matches = (o.candidateIds ?? []).map(
					(id) => row.candidates.find((c) => c.candidateId === id)?.standardForm ?? id,
				);
				details.append(
					el('p', original?.text ?? o.occurrenceId, 'muted'),
					el('strong', matches.join(' / ') || o.outcome),
					el('p', o.explanation),
				);
			}
			cell.append(details);
			grid.append(cell);
		}
		article.append(grid);
		host.append(article);
	}
}
document.getElementById('search').oninput = render;
async function refresh() {
	try {
		current = await fetch('/data', { cache: 'no-store' }).then((r) => r.json());
		render();
	} catch {
		document.getElementById('status').textContent = 'Comparison server unavailable';
	}
	if (!current || !['finished', 'failed'].includes(current.state)) setTimeout(refresh, 3000);
}
refresh();
