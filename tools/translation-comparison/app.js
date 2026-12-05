'use strict';
const $ = (id) => document.getElementById(id);
let data = null;
const el = (tag, text, cls) => {
	const n = document.createElement(tag);
	if (text != null) n.textContent = text;
	if (cls) n.className = cls;
	return n;
};
function render() {
	if (!data) return;
	$('status').textContent = `${data.state} · ${data.sentences.length} sentences`;
	$('metrics').replaceChildren(
		...data.results.map((r) => {
			const card = el('section', null, 'metric');
			card.append(
				el('h2', r.model.replace('claude-', '').replace('-5-5', ' 5.5')),
				el('span', r.state, 'badge'),
			);
			if (r.metrics) {
				card.append(
					el(
						'strong',
						`${(r.metrics.durationMs / 1000).toFixed(2)}s · ${r.metrics.estimatedUsd == null ? 'Cost unknown' : '$' + r.metrics.estimatedUsd.toFixed(6)}`,
					),
				);
				const u = r.metrics.usage;
				if (u)
					card.append(
						el(
							'p',
							`${u.input.toLocaleString()} input / ${u.output.toLocaleString()} output tokens`,
						),
					);
			}
			if (r.output) {
				const translated = r.output.sentences.filter(
					(s) => s.contextualTranslation !== null && s.literalTranslation !== null,
				).length;
				card.append(el('p', `${translated} / ${r.output.sentences.length} sentences translated`));
				if (!translated)
					card.append(
						el('p', 'No translations returned. Read the model’s explanations below.', 'flag'),
					);
			}
			if (r.error) card.append(el('p', r.error));
			return card;
		}),
	);
	const q = $('search').value.toLocaleLowerCase();
	const flagged = $('flags').checked;
	$('sentences').replaceChildren();
	for (const [i, s] of data.sentences.entries()) {
		const outputs = data.results.map((r) =>
			r.output?.sentences.find((v) => v.sentenceId === s.sentenceId),
		);
		if (flagged && !outputs.some((o) => o?.reviewFlags.length)) continue;
		if (
			q &&
			![s.text, ...outputs.flatMap((o) => [o?.contextualTranslation, o?.literalTranslation])]
				.filter(Boolean)
				.join(' ')
				.toLocaleLowerCase()
				.includes(q)
		)
			continue;
		const block = el('article', null, 'sentence');
		block.append(el('span', String(i + 1).padStart(2, '0'), 'number'), el('h2', s.text));
		const row = el('div', null, 'columns');
		outputs.forEach((o, j) => {
			const cell = el('section', null, 'translation');
			cell.append(el('h3', data.results[j].model.replace('claude-', '').replace('-5-5', ' 5.5')));
			if (o) {
				cell.append(
					el('span', 'CONTEXTUAL', 'label'),
					el('p', o.contextualTranslation ?? 'Unresolved'),
					el('span', 'LITERAL', 'label'),
					el('p', o.literalTranslation ?? 'Unresolved', 'literal'),
				);
				for (const flag of o.reviewFlags)
					cell.append(el('p', `${flag.code.replaceAll('_', ' ')} · ${flag.explanation}`, 'flag'));
			} else
				cell.append(
					el(
						'p',
						data.results[j].state === 'failed'
							? 'Request failed. No response to compare.'
							: 'Waiting for this model…',
						'literal',
					),
				);
			row.append(cell);
		});
		block.append(row);
		$('sentences').append(block);
	}
	$('prompt-text').textContent = data.prompt;
	$('settings').textContent = JSON.stringify(data.settings, null, 2);
}
$('search').oninput = render;
$('flags').onchange = render;
$('prompt-button').onclick = () => $('prompt').showModal();
$('close').onclick = () => $('prompt').close();
async function load() {
	try {
		const r = await fetch('/results', { cache: 'no-store' });
		data = await r.json();
		render();
		if (
			!['finished'].includes(data.state) &&
			!data.state.includes('failed') &&
			!data.state.includes('missing') &&
			!data.state.includes('unavailable')
		)
			setTimeout(load, 2000);
	} catch {
		$('status').textContent = 'Comparison server unavailable. Results were held in memory.';
	}
}
load();
