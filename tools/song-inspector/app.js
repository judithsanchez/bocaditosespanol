'use strict';
let data = null,
	words = [],
	busy = false,
	viewMode = 'sentences';
const $ = (id) => document.getElementById(id);
const el = (tag, text, cls) => {
	const n = document.createElement(tag);
	if (text !== undefined) n.textContent = text;
	if (cls) n.className = cls;
	return n;
};
const add = (parent, ...children) => {
	parent.append(...children);
	return parent;
};
const button = (text, fn) => {
	const b = el('button', text);
	b.type = 'button';
	b.onclick = fn;
	return b;
};
function setBusy(value) {
	busy = value;
	for (const id of ['load', 'clear']) $(id).disabled = value;
}
function rebuild() {
	words = data ? wordView.build(data) : [];
	render();
}
async function process(options = {}) {
	if (busy) return;
	setBusy(true);
	$('status').textContent = 'Loading grammar and meanings…';
	const timer = setInterval(async () => {
		try {
			const r = await fetch('/api/dictionary/status', {
				method: 'POST',
				headers: { 'X-Song-Inspector': '1' },
				cache: 'no-store',
			});
			if (!r.ok) return;
			const p = await r.json();
			if (p.running && busy)
				$('status').textContent =
					`Loading dictionary meanings: ${p.completed} / ${p.total} lookups · ${p.requested} requests · ${p.reused} reused`;
		} catch {}
	}, 2500);
	try {
		const r = await fetch('/api/process', {
			method: 'POST',
			cache: 'no-store',
			headers: { 'Content-Type': 'application/json', 'X-Song-Inspector': '1' },
			body: JSON.stringify(options),
		});
		const result = await r.json();
		if (!r.ok) throw new Error(result.error);
		data = result;
		$('identity').textContent = `${data.record.trackName} · ${data.record.artistName}`;
		const stats = data.dictionaryEvidence?.stats;
		$('status').textContent =
			`Loaded grammar and ${stats?.entries ?? 0} dictionary entries.${stats?.failed ? ` ${stats.failed} lookups can be retried.` : ''}`;
		rebuild();
	} catch {
		$('status').textContent =
			'Processing failed. Existing results remain available; try loading the song again.';
	} finally {
		clearInterval(timer);
		setBusy(false);
	}
}

const cards = wordCards.create({
	el,
	add,
	button,
	getData: () => data,
	reload: () => process(data?.settings || {}),
});
const sentenceReader = sentenceView.create({
	el,
	add,
	button,
	wordCard: cards.wordCard,
	occurrenceContent: cards.occurrenceContent,
});
let visibleLimit = 12;
function render() {
	cards.reset();
	sentenceReader.reset();
	$('view').replaceChildren();
	$('metrics').replaceChildren();
	$('controls').hidden = !data;
	if (!data) {
		$('view').append(el('p', 'Load a song to explore its words.'));
		return;
	}
	for (const [label, count] of [
		['Words', words.length],
		['Occurrences', data.source.fullSongWordCount],
		['Sentences', data.source.sentences.length],
	])
		$('metrics').append(
			add(
				el('span', undefined, 'summary-stat'),
				el('strong', count),
				document.createTextNode(` ${label}`),
			),
		);
	$('sentences').setAttribute('aria-pressed', String(viewMode === 'sentences'));
	$('word-list').setAttribute('aria-pressed', String(viewMode === 'words'));
	$('view-help').textContent =
		viewMode === 'sentences'
			? 'Hover for meanings. Select a word for grammar and occurrences.'
			: 'Meanings, grammar and occurrences for each written word.';
	if (viewMode === 'sentences') {
		const result = sentenceReader.render(
			data.source,
			words,
			$('search').value,
			$('search-scope').value,
		);
		$('view').append(result.host);
		$('result-count').textContent =
			`${data.source.sentences.length} sentences${$('search').value.trim() ? ` · ${result.matches} matches` : ''}`;
		return;
	}
	const found = words.filter((g) =>
		wordView.matches(g, $('search').value, $('search-scope').value),
	);
	$('result-count').textContent = `${found.length} word${found.length === 1 ? '' : 's'}`;
	for (const group of found.slice(0, visibleLimit)) $('view').append(cards.wordCard(group));
	if (found.length > visibleLimit)
		$('view').append(
			button(`Show more (${found.length - visibleLimit} remaining)`, () => {
				visibleLimit += 12;
				render();
			}),
		);
	if (!found.length) $('view').append(el('p', 'No matching words.'));
}
$('load').onclick = () => process();
$('search').oninput = () => {
	visibleLimit = 12;
	render();
};
$('search-scope').onchange = () => {
	visibleLimit = 12;
	const exact = $('search-scope').value === 'word';
	$('search-label').textContent = exact ? 'Search word' : 'Search meanings and grammar';
	$('search').placeholder = exact ? 'e.g. por, ven, acá…' : 'Meaning, lemma or grammar…';
	render();
};
$('sentences').onclick = () => {
	viewMode = 'sentences';
	render();
};
$('word-list').onclick = () => {
	viewMode = 'words';
	render();
};
$('clear').onclick = async () => {
	if (busy) return;
	setBusy(true);
	try {
		const r = await fetch('/api/clear', { method: 'POST', headers: { 'X-Song-Inspector': '1' } });
		if (!r.ok) throw new Error();
		data = null;
		words = [];
		rebuild();
		$('status').textContent = 'Memory cleared.';
	} catch {
		$('status').textContent = 'Could not clear memory.';
	} finally {
		setBusy(false);
	}
};
window.addEventListener('pagehide', () => {
	cards.reset();
	sentenceReader.reset();
	data = null;
	words = [];
	$('view').replaceChildren();
});
render();
process();
