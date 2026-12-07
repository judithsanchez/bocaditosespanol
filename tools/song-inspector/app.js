'use strict';
let data = null,
	words = [],
	busy = false,
	viewMode = 'candidates';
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
	const queue = clarificationQueue();
	$('ai-candidates').textContent = `AI round 1 (${queue.length})`;
	$('ai-candidates').setAttribute('aria-pressed', String(viewMode === 'candidates'));
	$('waiting-checks').textContent = `Waiting for checks (${waitingQueue().length})`;
	$('waiting-checks').setAttribute('aria-pressed', String(viewMode === 'waiting'));
	$('sentences').setAttribute('aria-pressed', String(viewMode === 'sentences'));
	$('word-list').setAttribute('aria-pressed', String(viewMode === 'words'));
	$('view-help').textContent =
		viewMode === 'sentences'
			? 'Hover for meanings. Select a word for grammar and occurrences.'
			: 'Meanings, grammar and occurrences for each written word.';
	if (viewMode === 'candidates' || viewMode === 'waiting') {
		renderCandidates(viewMode === 'waiting' ? waitingQueue() : queue);
		return;
	}
	if (viewMode === 'sentences') {
		const result = sentenceReader.render(data.source, words, $('search').value, 'word');
		$('view').append(result.host);
		$('result-count').textContent =
			`${data.source.sentences.length} sentences${$('search').value.trim() ? ` · ${result.matches} matches` : ''}`;
		return;
	}
	const found = words.filter((g) => matchesWord(g.key));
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
$('sentences').onclick = () => {
	viewMode = 'sentences';
	render();
};
$('ai-candidates').onclick = () => {
	viewMode = 'candidates';
	$('search').value = '';
	visibleLimit = 12;
	render();
};
$('waiting-checks').onclick = () => {
	viewMode = 'waiting';
	visibleLimit = 12;
	$('search').value = '';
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

function matchesWord(word) {
	const normalize = (value) => value.normalize('NFC').toLocaleLowerCase('es').replaceAll('’', "'");
	return normalize(word).includes(normalize($('search').value.trim()));
}
// Mirror planIdentityRecovery: provider gaps wait; known composed readings are recognized.
function waitingQueue() {
	return (data?.clarification?.forms || []).filter((row) =>
		row.reasons.some((r) => ['PROVIDER_RETRY', 'NOT_CHECKED'].includes(r)),
	);
}
function clarificationQueue() {
	return (data?.clarification?.forms || []).filter(
		(row) =>
			!row.reasons.some((r) => ['PROVIDER_RETRY', 'NOT_CHECKED'].includes(r)) &&
			((!row.candidates.length && !(row.decompositions || []).length) ||
				row.reasons.includes('MARKED_FORM')),
	);
}
function renderCandidates(queue) {
	const waiting = viewMode === 'waiting';
	const totalOccurrences = new Set(queue.flatMap((row) => row.occurrenceIds)).size;
	$('view-help').textContent = waiting
		? 'Provider failures or incomplete checks. These words are held out of AI round 1.'
		: 'First AI round: identify unknown words, names and shortened spellings. No AI has run.';

	const visible = queue.filter((row) => matchesWord(row.form));
	$('result-count').textContent =
		`${visible.length} of ${queue.length} words · ${totalOccurrences} occurrences`;

	for (const row of visible) {
		const card = el('article', undefined, 'clarification-card');
		const heading = el('div', undefined, 'word-heading');
		heading.append(
			el('h2', row.form),
			el(
				'span',
				`${row.occurrenceIds.length} occurrence${row.occurrenceIds.length === 1 ? '' : 's'}`,
				'pill',
			),
		);
		heading.append(button('All word information', () => openCandidate(row.form)));
		card.append(heading);
		const list = el('ul', undefined, 'clarification-reasons');
		if (waiting) {
			if (row.reasons.includes('PROVIDER_RETRY'))
				list.append(
					el(
						'li',
						'Provider retry needed' +
							(row.failedSources.length ? ': ' + row.failedSources.join(', ') : ''),
					),
				);
			if (row.reasons.includes('NOT_CHECKED')) list.append(el('li', 'Source checks incomplete'));
		} else {
			list.append(
				el(
					'li',
					row.reasons.includes('MARKED_FORM')
						? 'Identify the standard spelling'
						: 'No lexical identity found — may be a name or unknown form',
				),
			);
		}
		card.append(list);

		const ids = new Set(row.occurrenceIds),
			sentences = new Map();
		for (const occurrence of data.source.occurrences.filter((o) => ids.has(o.occurrenceId))) {
			if (!sentences.has(occurrence.sentenceId)) sentences.set(occurrence.sentenceId, []);
			sentences.get(occurrence.sentenceId).push(occurrence);
		}
		const occurrenceList = el('div');
		occurrenceList.hidden = true;
		const toggle = button(`▸ Occurrences (${row.occurrenceIds.length})`, () => {
			occurrenceList.hidden = !occurrenceList.hidden;
			toggle.textContent = `${occurrenceList.hidden ? '▸' : '▾'} Occurrences (${row.occurrenceIds.length})`;
			toggle.setAttribute('aria-expanded', String(!occurrenceList.hidden));
		});
		toggle.className = 'occurrence-toggle';
		toggle.setAttribute('aria-expanded', 'false');
		card.append(toggle, occurrenceList);
		for (const [id, occurrences] of sentences) {
			const sentence = data.source.sentences.find((s) => s.sentenceId === id);
			if (!sentence) continue;
			const line = el('p', undefined, 'occurrence-line');
			let cursor = 0;
			for (const occurrence of occurrences.sort((a, b) => a.start - b.start)) {
				line.append(
					document.createTextNode(sentence.content.slice(cursor, occurrence.start)),
					el('mark', sentence.content.slice(occurrence.start, occurrence.end)),
				);
				cursor = occurrence.end;
			}
			line.append(document.createTextNode(sentence.content.slice(cursor)));
			occurrenceList.append(line);
		}
		$('view').append(card);
	}
	if (!visible.length) $('view').append(el('p', 'No words in this queue match your search.'));
}
function openCandidate(key) {
	const word = words.find((w) => w.key === key);
	if (!word) return;
	const dialog = el('dialog', undefined, 'token-dialog');
	const heading = el('div', undefined, 'token-dialog-heading');
	heading.append(
		el('h2', key),
		button('Close', () => dialog.close()),
	);
	const body = el('div', undefined, 'token-dialog-body');
	body.append(cards.wordCard(word));
	dialog.append(heading, body);
	dialog.addEventListener('close', () => dialog.remove());
	document.body.append(dialog);
	dialog.showModal();
}
