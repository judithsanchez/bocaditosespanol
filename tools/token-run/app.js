const $ = (id) => document.getElementById(id);
let data = null,
	onlyAttention = true,
	last = '';
const el = (tag, text) => {
	const e = document.createElement(tag);
	e.textContent = text;
	return e;
};
function render() {
	if (!data) return;
	$('status').textContent =
		`${data.stage} · ${data.detail}${data.provider ? ' · ' + data.provider : ''}`;
	$('start').disabled = !['idle', 'failed', 'complete'].includes(data.stage);
	const result = data.result?.result;
	$('summary').replaceChildren();
	$('words').replaceChildren();
	$('details').replaceChildren();
	if (result) {
		$('summary').append(
			el(
				'p',
				`${result.counts.ready} ready · ${result.counts.names} names · ${result.counts.nonLexical} vocalizations · ${result.counts.review} review · ${result.counts.retry} retry`,
			),
		);
		if (data.result.database)
			$('summary').append(
				el(
					'p',
					`${data.result.database.hitForms} words reused from database · ${data.result.database.processedForms} processed`,
				),
			);
		const words = result.words.filter(
			(w) =>
				(!onlyAttention || ['REVIEW', 'RETRY'].includes(w.state)) &&
				w.form.includes($('search').value.toLowerCase()),
		);
		if (!words.length) $('words').append(el('p', 'No matching words need attention.'));
		for (const word of words) {
			const card = el('article', '');
			const heading = el('header', '');
			heading.append(
				el('h2', word.form),
				el('small', `${word.state} · ${word.occurrenceIds.length} occurrences`),
			);
			card.append(heading);
			for (const reason of word.reasons) card.append(el('p', reason));
			card.append(
				el(
					'p',
					word.identities.map((i) => `${i.lemma} · ${i.partOfSpeech.toLowerCase()}`).join(' / '),
				),
			);
			for (const entry of word.entries ?? []) {
				if (entry.role === 'ALTERNATIVE') card.append(el('small', 'Other standalone reading'));
				card.append(
					el(
						'strong',
						`${entry.target.lemma} · ${entry.target.partOfSpeech.toLowerCase()}${entry.target.kind === 'PROPER_NAME' ? ' · name' : ''}`,
					),
				);
				for (const meaning of entry.meanings) card.append(el('p', meaning));
			}
			for (const parts of word.decompositions ?? []) {
				card.append(el('small', 'Components'));
				for (const part of parts)
					card.append(el('p', `${part.lemma}: ${part.englishMeanings.join(' / ')}`));
			}
			if (word.origin === 'AI' || word.origin === 'MIXED')
				card.append(el('small', 'Includes AI-proposed meaning'));
			const occurrences = el('details', '');
			occurrences.append(el('summary', `Occurrences (${word.occurrenceIds.length})`));
			for (const occurrence of data.result?.source?.occurrences ?? [])
				if (word.occurrenceIds.includes(occurrence.occurrenceId)) {
					const sentence = data.result.source.sentences.find(
						(s) => s.sentenceId === occurrence.sentenceId,
					);
					if (sentence) occurrences.append(el('p', sentence.content));
				}
			card.append(occurrences);
			$('words').append(card);
		}
	}
	for (const m of data.metrics ?? [])
		$('details').append(
			el(
				'p',
				`${m.kind}: ${m.reused ? 'reused saved response' : m.state} ${m.provider ?? ''} ${m.durationMs ? Math.round(m.durationMs / 1000) + 's' : ''}`,
			),
		);
	for (const r of data.routing ?? [])
		$('details').append(el('p', `${r.reason} · source ${r.start}–${r.end} · ${r.method}`));
	for (const error of data.result?.errors ?? []) $('details').append(el('p', error));
}
$('run').onsubmit = async (e) => {
	e.preventDefault();
	$('start').disabled = true;
	try {
		const r = await fetch('/run', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', 'X-Token-Run': '1' },
			body: JSON.stringify({ recordId: Number($('record').value), lyrics: $('lyrics').value }),
		});
		if (!r.ok) throw Error();
		await poll();
	} catch {
		$('status').textContent = 'Could not start processing';
		$('start').disabled = false;
	}
};
$('attention').onclick = () => {
	onlyAttention = true;
	render();
};
$('all').onclick = () => {
	onlyAttention = false;
	render();
};
$('search').oninput = render;
async function poll() {
	try {
		const r = await fetch('/data');
		const next = await r.json();
		const encoded = JSON.stringify(next);
		if (encoded !== last) {
			last = encoded;
			data = next;
			render();
		}
	} catch {
		$('status').textContent = 'Runner disconnected. Saved AI responses remain available.';
	}
}
poll();
setInterval(poll, 2000);
