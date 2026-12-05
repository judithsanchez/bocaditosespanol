'use strict';
let data = null,
	words = [],
	busy = false;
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
const json = (value) => el('pre', JSON.stringify(value, null, 2));
function link(label, url) {
	const a = el('a', label);
	a.href = url;
	a.target = '_blank';
	a.rel = 'noopener noreferrer';
	return a;
}
// Build large evidence tables only when opened. They stay in the same word card.
function disclosure(title, content) {
	const d = el('details');
	d.append(el('summary', title));
	let built = false;
	d.addEventListener('toggle', () => {
		if (d.open && !built) {
			d.append(content());
			built = true;
		}
	});
	return d;
}
function setBusy(value) {
	busy = value;
	for (const id of ['load', 'clear']) $(id).disabled = value;
}
function rebuild() {
	words = data ? wordView.build(data) : [];
	render();
	renderDiagnostics();
}
async function process(options = {}) {
	if (busy) return;
	setBusy(true);
	$('status').textContent = 'Processing song: source → morphology → dictionary…';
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
			`Processing complete: grammar and ${stats?.entries ?? 0} dictionary entries loaded.${stats?.failed ? ` ${stats.failed} dictionary lookups failed; other results remain available.` : ''}`;
		rebuild();
	} catch {
		$('status').textContent =
			'Processing failed. Existing results remain available; try loading the song again.';
	} finally {
		clearInterval(timer);
		setBusy(false);
	}
}
// Source tag labels are a display glossary, not a new grammar conversion.
// UniMorph schema: https://unimorph.github.io/doc/unimorph-schema.pdf
// Spanish LGSPEC labels: https://github.com/unimorph/spa
const unimorphLabels = {
	V: 'Verb',
	N: 'Noun',
	ADJ: 'Adjective',
	PRO: 'Pronoun',
	IMP: 'Imperative',
	IND: 'Indicative',
	SBJV: 'Subjunctive',
	COND: 'Conditional',
	PRS: 'Present',
	PST: 'Past',
	FUT: 'Future',
	IPFV: 'Imperfective',
	PFV: 'Perfective',
	SG: 'Singular',
	PL: 'Plural',
	1: 'First person',
	2: 'Second person',
	3: 'Third person',
	INFM: 'Informal',
	FORM: 'Formal',
	ACC: 'Accusative',
	DAT: 'Dative',
	MASC: 'Masculine',
	FEM: 'Feminine',
	NEG: 'Negative',
	POS: 'Positive',
	NFIN: 'Nonfinite',
	'V.CVB': 'Converb (Spanish gerund)',
	'V.PTCP': 'Participle',
	LGSPEC1: 'Spanish imperfect -ra form',
	LGSPEC2: 'Spanish imperfect -se form',
};
const nativeLabel = (tag) =>
	unimorphLabels[tag] ||
	(tag.includes('+')
		? tag
				.split('+')
				.map((t) => unimorphLabels[t] || t)
				.join(' + ')
		: 'Label not in display glossary');
function plainTable(headers, rows) {
	const t = el('table', undefined, 'grammar-table'),
		head = el('thead'),
		tr = el('tr');
	for (const h of headers) {
		const th = el('th', h);
		th.scope = 'col';
		tr.append(th);
	}
	head.append(tr);
	t.append(head);
	const body = el('tbody');
	for (const values of rows) {
		const row = el('tr');
		for (const v of values) {
			const cell = el('td');
			cell.append(v instanceof Node ? v : document.createTextNode(String(v ?? '—')));
			row.append(cell);
		}
		body.append(row);
	}
	t.append(body);
	return t;
}
function sourceAnalysis(native, tool) {
	const cell = el('div');
	cell.append(el('code', native, 'native-analysis'));
	if (tool === 'UNIMORPH') {
		const [lemma, ...rest] = native.split('\t');
		const tags = rest.join('\t').split(';');
		cell.append(
			el('p', `Source lemma: ${lemma}`),
			plainTable(
				['Order', 'Original tag', 'Meaning'],
				tags.map((tag, i) => [i + 1, tag, nativeLabel(tag)]),
			),
		);
	} else {
		const components = native.split('+');
		cell.append(
			plainTable(
				['Component', 'Source lemma', 'Original tags'],
				components.map((part, i) => [
					i + 1,
					part.split('<')[0],
					Array.from(part.matchAll(/<([^<>]+)>/g), (m) => m[1]).join(' · ') || part,
				]),
			),
		);
	}
	return cell;
}
function convertedAnalysis(analysis) {
	const cell = el('div');
	if (!analysis) {
		cell.append(
			el('p', 'Conversion not implemented'),
			el(
				'p',
				'All source tags are shown alongside. This reading has no converted grammar fields yet.',
				'muted',
			),
		);
		return cell;
	}
	for (const c of analysis.components) {
		cell.append(el('strong', `${c.lemma} · ${c.grammar.partOfSpeech}`));
		cell.append(
			plainTable(
				['Field', 'Value', 'State'],
				Object.entries(c.grammar).map(([field, v]) => [
					field === 'usesMente'
						? 'Ends in -mente (calculated from spelling)'
						: field === 'adverbType'
							? 'Adverb type'
							: field,
					typeof v === 'object' ? (v.value === undefined ? '—' : JSON.stringify(v.value)) : v,
					typeof v === 'object' ? v.state : 'KNOWN',
				]),
			),
		);
		if (c.unmappedTags.length)
			cell.append(el('p', `Tags outside our conversion: ${c.unmappedTags.join(' · ')}`));
	}
	return cell;
}
function morphDetails(row) {
	const result = el('section');
	result.append(
		el('h3', `${row.form} · ${row.state}`),
		el(
			'p',
			`${row.candidateCount} distinct mapped candidates. Alternatives and source differences are not a contextual decision.`,
			'muted',
		),
	);
	for (const source of row.sources) {
		const records = [
			...source.analyses.map((analysis) => ({ native: analysis.native, analysis })),
			...source.unmappedAnalyses.map((native) => ({ native })),
		];
		result.append(
			el('h3', `${source.tool}: ${source.state}`),
			el('p', `Source version: ${source.version}`, 'muted'),
			plainTable(
				['Reading', 'Complete source analysis', 'Our converted fields'],
				records.map((r, i) => [
					i + 1,
					sourceAnalysis(r.native, source.tool),
					convertedAnalysis(r.analysis),
				]),
			),
		);
		if (source.ignoredDatasetRows)
			result.append(
				el(
					'p',
					`${source.ignoredDatasetRows} malformed rows excluded from this source dataset.`,
					'muted',
				),
			);
		if (source.reason) result.append(el('p', source.reason));
	}
	return result;
}

function lemmaContent(p) {
	const d = el('section');
	d.append(
		el('h3', `${p.lemma} · ${p.partOfSpeech}`),
		el('p', `${p.state} · ${p.forms.length} available written forms · UniMorph ${p.version}`),
	);
	d.append(
		el(
			'p',
			'These are all rows for this lemma and part of speech in the pinned dataset. Coverage may be incomplete; these forms are not added to song occurrences.',
			'muted',
		),
	);
	if (p.state === 'MISSING')
		d.append(
			el(
				'p',
				'No matching lemma/POS rows in this UniMorph snapshot. Apertium’s observed reading is retained.',
			),
		);
	if (p.state === 'UNSUPPORTED_POS')
		d.append(
			el(
				'p',
				'This dataset supports nouns, verbs and adjectives. This part of speech is not covered.',
			),
		);
	if (p.reason) d.append(el('p', p.reason));
	const records = p.forms.flatMap((f) => [
		...f.analyses.map((a) => ({ form: f.form, analysis: a })),
		...f.unmappedAnalyses.map((native) => ({ form: f.form, native })),
	]);
	const model = grammarView.matrix(records);
	d.append(
		el(
			'p',
			'Pronombres en las filas; tiempos en las columnas. Cada celda contiene únicamente formas presentes en UniMorph. Pulsa una forma para ver su análisis.',
			'muted',
		),
	);
	const evidence = el('section', undefined, 'matrix-evidence');
	evidence.hidden = true;
	const formCell = (rows) => {
		if (!rows.length) return el('span', '—', 'muted');
		const box = el('div', undefined, 'matrix-forms');
		for (const form of [...new Set(rows.map((r) => r.form))]) {
			const b = button(form, () => {
				evidence.hidden = false;
				evidence.replaceChildren(
					button('Cerrar análisis', () => {
						evidence.hidden = true;
					}),
					el('h3', form),
				);
				for (const r of rows.filter((r) => r.form === form))
					evidence.append(sourceAnalysis(r.native, 'UNIMORPH'), convertedAnalysis(r.analysis));
				evidence.scrollIntoView({ block: 'nearest' });
			});
			b.className = 'conjugated-form';
			box.append(b);
		}
		return box;
	};
	const basics = el('div', undefined, 'nonfinite-summary');
	for (const name of ['Infinitivo', 'Gerundio', 'Participio']) {
		const rows = model.nonfinite.filter((r) => r.section === name);
		if (rows.length)
			basics.append(add(el('div'), el('span', name, 'nonfinite-label'), formCell(rows)));
	}
	if (basics.childNodes.length) d.append(basics);
	d.append(
		el(
			'p',
			'“—” = sin dato en esta fuente. Tú/vos comparten fila porque estos registros no distinguen el voseo. Las variantes de usted/ustedes se reúnen con la tercera persona sin eliminar su evidencia.',
			'muted',
		),
	);
	const renderMatrix = (matrix, parent, title, rowHeader = 'Pronombre') => {
		const block = el('section', undefined, 'conjugation-section');
		block.append(el('h3', title));
		const labels = {
			'Pretérito perfecto simple': 'Pretérito',
			'Pretérito imperfecto': 'Imperfecto',
			'Pretérito imperfecto · -ra': 'Imperfecto (-ra)',
			'Pretérito imperfecto · -se': 'Imperfecto (-se)',
			'No indicado': 'Polaridad no indicada',
		};
		const table = plainTable(
			[rowHeader, ...matrix.columns.map((c) => labels[c] || c)],
			matrix.rows.map((r) => [r.subject, ...r.cells.map(formCell)]),
		);
		table.classList.add('conjugation-matrix');
		block.append(add(el('div', undefined, 'conjugation-scroll'), table));
		parent.append(block);
	};
	for (const matrix of model.tables) renderMatrix(matrix, d, `${matrix.title} de «${p.lemma}»`);
	if (model.attached.length) {
		const section = el('section', undefined, 'attached-conjugations');
		section.append(
			el('h2', 'Formas con pronombres adjuntos'),
			el(
				'p',
				'Misma disposición: sujetos en las filas y tiempos en las columnas. Filtra el pronombre adjunto para comparar sus formas.',
				'muted',
			),
		);
		const filter = el('select');
		filter.setAttribute('aria-label', 'Filtrar pronombre adjunto');
		const all = el('option', 'Todos los pronombres adjuntos');
		all.value = 'all';
		filter.append(all);
		const choices = new Map(
			model.attached.map((row) => [grammarView.pronounKey(row), grammarView.pronounLabel(row)]),
		);
		for (const [key, label] of choices) {
			const option = el('option', label);
			option.value = key;
			filter.append(option);
		}
		const host = el('div');
		const draw = () => {
			const rows = model.attached.filter(
				(row) => filter.value === 'all' || grammarView.pronounKey(row) === filter.value,
			);
			const grids = grammarView.attachedMatrices(rows);
			host.replaceChildren(
				el(
					'p',
					`${rows.length} análisis · ${new Set(rows.map((r) => r.form)).size} formas escritas`,
					'muted',
				),
			);
			for (const grid of grids.tables)
				renderMatrix(grid, host, `${grid.title} con pronombres adjuntos`, 'Pronombre sujeto');
			if (grids.impersonal.rows.length) {
				host.append(
					el(
						'p',
						'Infinitivos, gerundios y participios no tienen persona verbal: aquí las filas identifican el pronombre adjunto. Los registros que no indican la forma verbal quedan en su propia columna.',
						'muted',
					),
				);
				renderMatrix(grids.impersonal, host, 'Formas sin persona verbal', 'Pronombre adjunto');
			}
		};
		filter.onchange = draw;
		section.append(filter, host);
		draw();
		d.append(section);
	}
	const extra = (title, rows) => {
		if (!rows.length) return;
		const section = el('section', undefined, 'conjugation-section');
		section.append(el('h3', title));
		const search = el('input');
		search.type = 'search';
		search.placeholder = 'Buscar forma o características…';
		search.setAttribute('aria-label', title);
		const host = el('div');
		const draw = () => {
			const found = rows.filter((r) =>
				JSON.stringify(r).toLocaleLowerCase().includes(search.value.toLocaleLowerCase()),
			);
			host.replaceChildren(
				el('p', `${found.length} análisis`, 'muted'),
				add(
					el('div', undefined, 'conjugation-scroll'),
					plainTable(
						[
							'Forma',
							'Forma verbal / modo',
							'Tiempo',
							'Persona del verbo',
							'Número del verbo',
							'Pronombre adjunto',
						],
						found.map((r) => [
							formCell([r]),
							r.section,
							r.subtitle || 'No indicado',
							r.person,
							r.number,
							r.pronouns
								.map((p) =>
									[
										p.person,
										p.number,
										p.grammaticalCase,
										p.gender === 'No indicado' ? '' : p.gender,
									]
										.filter(Boolean)
										.join(' · '),
								)
								.join(' + ') || '—',
						]),
					),
				),
			);
		};
		search.oninput = draw;
		section.append(search, host);
		draw();
		d.append(section);
	};
	extra('Otros datos de la fuente', model.other);
	d.append(
		evidence,
		el(
			'p',
			`${records.length} análisis conservados. Las formas repetidas se muestran una vez por celda; sus análisis originales siguen disponibles. No se marca la irregularidad: la fuente no aporta ese detalle.`,
			'muted',
		),
	);
	return d;
}
function dictionaryTable(headers, rows) {
	const t = plainTable(headers, rows);
	t.classList.add('dictionary-table');
	return add(el('div', undefined, 'dictionary-scroll'), t);
}
function dictionaryContent(row, seen = new Set()) {
	const d = el('section');
	seen = new Set([...seen, row.word]);
	d.append(
		el('h3', `${row.word} · Kaikki dictionary`),
		el(
			'p',
			`${row.state}${row.reason ? ` · ${row.reason}` : ''} · ${row.invalidRecords} excluded source records`,
		),
	);
	if (row.provenance)
		d.append(
			link('Kaikki source record', row.provenance.url),
			document.createTextNode(' · '),
			link('English Wiktionary attribution', row.provenance.wiktionaryUrl),
			el(
				'p',
				`Retrieved ${row.provenance.retrievedAt} · SHA-256 ${row.provenance.sha256}`,
				'muted',
			),
		);
	d.append(
		el(
			'p',
			'These are source glosses, not approved translation equivalents or the meaning selected for this sentence. Source targets open independent entries; matching the target word does not certify the relation’s POS or sense.',
			'notice',
		),
	);
	for (const entry of row.entries) {
		const section = el('section', undefined, 'conjugation-section');
		section.append(
			el(
				'h3',
				`${entry.word} · ${entry.partOfSpeech || 'UNMAPPED POS'} (${entry.nativePos})${entry.etymologyNumber ? ` · source group ${entry.etymologyNumber}` : ''}`,
			),
		);
		section.append(
			dictionaryTable(
				['Sense', 'English glosses', 'Kind', 'Source labels', 'Topics', 'Form / alias targets'],
				entry.senses.map((sense, i) => {
					const glosses = el('div');
					sense.englishGlosses.forEach((g) => glosses.append(el('p', g)));
					const targets = el('div');
					for (const ref of sense.references) {
						const match = data.dictionaryEvidence.lookups.find(
							(r) => r.word === ref.word.normalize('NFC'),
						);
						targets.append(el('p', ref.kind));
						if (ref.lookupAllowed && match)
							targets.append(
								seen.has(match.word)
									? el('span', `${ref.word} · already shown in this reference chain`)
									: disclosure(`${ref.word} · ${match.state}`, () =>
											dictionaryContent(match, seen),
										),
							);
						else targets.append(el('span', `${ref.word} · not followed`));
						if (ref.extra) targets.append(el('p', ref.extra, 'muted'));
					}
					return [
						i + 1,
						glosses,
						{
							LEXICAL_GLOSS: 'Lexical meaning',
							FORM_REFERENCE: 'Form / alias description',
							NO_GLOSS: 'No gloss',
						}[sense.kind],
						[...sense.tags, ...sense.rawTags].join(' · ') || 'Unknown / no label',
						sense.topics.join(' · ') || '—',
						targets,
					];
				}),
			),
		);
		if (entry.forms.length) {
			const forms = el('details');
			forms.append(
				el('summary', `${entry.forms.length} supplementary source form records`),
				el(
					'p',
					'Source labels only. Includes multiword and decorated forms; not imported into the canonical morphology index.',
					'muted',
				),
				dictionaryTable(
					['Written form', 'Source tags', 'Other labels'],
					entry.forms.map((f) => [f.form, f.tags.join(' · '), f.rawTags.join(' · ')]),
				),
			);
			section.append(forms);
		}
		const raw = el('details');
		raw.append(el('summary', 'Projected source fields'), json(entry));
		section.append(raw);
		d.append(section);
	}
	return d;
}
function occurrenceContent(group) {
	const section = el('div');
	for (const o of group.occurrences) {
		const s = data.source.sentences.find((s) => s.sentenceId === o.sentenceId),
			item = el('section', undefined, 'occurrence');
		if (s)
			item.append(
				add(
					el('p', undefined, 'source'),
					document.createTextNode(s.content.slice(0, o.start)),
					el('mark', s.content.slice(o.start, o.end)),
					document.createTextNode(s.content.slice(o.end)),
				),
			);
		item.append(
			el(
				'p',
				`Source span ${o.sourceStart}–${o.sourceEnd} · ${o.displayOnlyReason || 'Eligible for Spanish enrichment'} · ${o.orthography.join(', ') || 'No written marks'}`,
				'muted',
			),
		);
		const select = el('select');
		select.setAttribute('aria-label', `Routing for occurrence ${o.occurrenceId}`);
		for (const [value, label] of [
			['', 'Analyze as eligible'],
			['FOREIGN_LANGUAGE', 'Foreign language: skip Spanish'],
			['VOCALIZATION', 'Vocal sound: skip Spanish'],
		]) {
			const option = el('option', label);
			option.value = value;
			select.append(option);
		}
		select.value = o.displayOnlyReason || '';
		item.append(
			select,
			button('Apply routing in memory', () => {
				const spans = data.annotations.filter(
					(a) => a.end <= o.sourceStart || a.start >= o.sourceEnd,
				);
				if (select.value)
					spans.push({ start: o.sourceStart, end: o.sourceEnd, reason: select.value });
				spans.sort((a, b) => a.start - b.start);
				process({ ...data.settings, annotations: spans });
			}),
			disclosure('Occurrence and dictionary lookup fields', () =>
				json({
					occurrence: o,
					lookup: group.lookups.find((r) => r.occurrenceId === o.occurrenceId),
				}),
			),
		);
		section.append(item);
	}
	return section;
}
function wordCard(group) {
	const card = el('article', undefined, 'word-card');
	card.dataset.word = group.key;
	card.append(
		add(
			el('div', undefined, 'word-heading'),
			el('h2', group.key),
			el(
				'span',
				`${group.occurrences.length} occurrence${group.occurrences.length === 1 ? '' : 's'}`,
				'tag',
			),
		),
	);
	card.append(
		el(
			'p',
			`Written as: ${group.surfaces.join(' / ')} · ${[...new Set(group.morphology.map((m) => m.state))].join(' / ') || 'Not analyzed'}`,
			'muted',
		),
	);
	const skipped = group.occurrences.filter((o) => o.displayOnlyReason).length;
	if (skipped)
		card.append(
			el(
				'p',
				`${skipped} occurrence(s) skip Spanish enrichment: ${[...new Set(group.occurrences.map((o) => o.displayOnlyReason).filter(Boolean))].join(', ')}.`,
			),
		);
	const summary = el('div', undefined, 'word-columns'),
		grammar = el('section'),
		meanings = el('section');
	grammar.append(el('h3', 'Grammar alternatives'));
	const readings = group.morphology.flatMap((m) =>
		m.sources.flatMap((s) => s.analyses.map((a) => ({ tool: s.tool, analysis: a }))),
	);
	if (readings.length) {
		const unique = new Map();
		for (const r of readings) {
			const k = JSON.stringify(r.analysis.components);
			if (!unique.has(k)) unique.set(k, { ...r, tools: [] });
			unique.get(k).tools.push(r.tool);
		}
		for (const r of unique.values())
			grammar.append(
				add(
					el('div', undefined, 'analysis-card'),
					el('p', [...new Set(r.tools)].join(' + '), 'muted'),
					convertedAnalysis(r.analysis),
				),
			);
	} else
		grammar.append(
			el('p', 'No mapped grammatical reading available. Unknown does not mean incorrect.', 'muted'),
		);
	meanings.append(el('h3', 'English meanings · Kaikki dictionary'));
	if (!data.dictionaryEvidence)
		meanings.append(el('p', 'Dictionary evidence is unavailable for this run.', 'muted'));
	else if (!group.dictionary.length)
		meanings.append(el('p', 'No dictionary lookup available for this form.', 'muted'));
	for (const { row, relation } of group.dictionary) {
		const section = el('section', undefined, 'meaning-group');
		section.append(el('h4', `${row.word} · ${relation}`));
		if (!row.entries.length)
			section.append(el('p', `${row.state}${row.reason ? ` · ${row.reason}` : ''}`, 'muted'));
		for (const entry of row.entries) {
			section.append(
				el(
					'p',
					`${entry.partOfSpeech || entry.nativePos + ' (unmapped POS)'}${entry.etymologyNumber ? ` · source group ${entry.etymologyNumber}` : ''}`,
					'sense-pos',
				),
			);
			const list = el('ol');
			for (const sense of entry.senses) {
				const li = el('li');
				for (const gloss of sense.englishGlosses) li.append(el('p', gloss));
				if (!sense.englishGlosses.length) li.append(el('p', 'No English gloss supplied.'));
				const labels = [...sense.tags, ...sense.rawTags, ...sense.topics];
				if (labels.length) li.append(el('p', labels.join(' · '), 'muted'));
				if (sense.kind !== 'LEXICAL_GLOSS')
					li.append(
						el(
							'p',
							`${sense.kind} · ${sense.references.map((r) => `${r.kind}: ${r.word}`).join('; ')}`,
							'muted',
						),
					);
				list.append(li);
			}
			section.append(list);
		}
		section.append(
			disclosure('Dictionary source, all fields and supplementary forms', () =>
				dictionaryContent(row),
			),
		);
		meanings.append(section);
	}
	add(summary, grammar, meanings);
	card.append(summary);
	card.append(
		disclosure(`Occurrences in the song (${group.occurrences.length})`, () =>
			occurrenceContent(group),
		),
	);
	card.append(
		disclosure('Original grammar analyses and source tags', () => {
			const host = el('div');
			for (const m of group.morphology) host.append(morphDetails(m));
			host.append(json(group.morphology));
			return host;
		}),
	);
	for (const p of group.paradigms)
		card.append(
			disclosure(
				`${p.lemma} · ${p.partOfSpeech} · conjugations and forms (${p.forms.length})`,
				() => lemmaContent(p),
			),
		);
	card.append(
		disclosure(`Mapped lexical candidates (${group.candidates.length}) and word fields`, () =>
			json({
				surfaces: group.surfaces,
				occurrences: group.occurrences,
				lookups: group.lookups,
				candidates: group.candidates,
			}),
		),
	);
	return card;
}
function render() {
	$('view').replaceChildren();
	$('metrics').replaceChildren();
	$('controls').hidden = !data;
	if (!data) {
		$('view').append(el('p', 'Load the song to see all its words in one list.'));
		$('result-count').textContent = '';
		return;
	}
	for (const [label, count] of [
		['Written forms', words.length],
		['Occurrences', data.source.fullSongWordCount],
		['Counted words', data.source.countedWordCount],
		['Sentence units', data.source.sentences.length],
		['Dictionary lookups', data.dictionaryEvidence?.lookups.length || 0],
		['AI calls', 0],
	])
		$('metrics').append(
			add(el('div', undefined, 'metric'), el('strong', count), el('span', label)),
		);
	const found = words.filter((g) => wordView.matches(g, $('search').value));
	$('result-count').textContent =
		`${found.length} of ${words.length} written forms · grouped in order of first appearance`;
	const fragment = document.createDocumentFragment();
	for (const group of found) fragment.append(wordCard(group));
	$('view').append(fragment);
	if (!found.length)
		$('view').append(
			el('p', 'No matching words. Try a spelling, base word, English meaning or grammar feature.'),
		);
}
function renderDiagnostics() {
	const host = $('diagnostics');
	host.replaceChildren();
	if (!data) return;
	host.append(
		disclosure('Whole-song processing details', () => {
			const section = el('section');
			section.append(
				el(
					'p',
					'Mechanical sentence boundaries, passage blocks, pending work and topic plans. Source text stays in memory.',
				),
			);
			const limits = el('div', undefined, 'controls'),
				maxWords = el('input'),
				maxSentences = el('input');
			maxWords.type = maxSentences.type = 'number';
			maxWords.min = maxSentences.min = 1;
			maxWords.max = 1000;
			maxSentences.max = 20;
			maxWords.value = data.settings.maxWords;
			maxSentences.value = data.settings.maxSentences;
			limits.append(
				add(el('label', 'Excerpt word limit'), maxWords),
				add(el('label', 'Sentence limit'), maxSentences),
				button('Replan in memory', () =>
					process({
						...data.settings,
						annotations: data.annotations,
						maxWords: Number(maxWords.value),
						maxSentences: Number(maxSentences.value),
					}),
				),
			);
			section.append(limits);
			const topics = el('select');
			topics.setAttribute('aria-label', 'Experimental topic focus');
			topics.append(el('option', 'No topic focus'));
			topics.firstChild.value = '';
			for (const [code, definition] of Object.entries(data.topicDefinitions)) {
				const option = el('option', definition.label);
				option.value = code;
				topics.append(option);
			}
			topics.value = data.settings.focus?.topicCodes[0] || '';
			section.append(
				topics,
				button('Apply topic focus', () =>
					process({
						...data.settings,
						annotations: data.annotations,
						focus: topics.value ? { topicCodes: [topics.value], match: 'ANY' } : null,
					}),
				),
			);
			for (const [key, value] of Object.entries(data))
				section.append(disclosure(key, () => json(value)));
			return section;
		}),
	);
	if (data.dictionaryEvidence)
		host.append(
			add(
				el('p', undefined, 'muted'),
				link('Kaikki / English Wiktionary', 'https://kaikki.org/dictionary/Spanish/index.html'),
				document.createTextNode(' · '),
				link('CC BY-SA 4.0', data.dictionaryEvidence.attribution.licenseUrl),
				document.createTextNode(
					' · Selected-field projection; examples, media and etymology prose omitted.',
				),
			),
		);
}
$('load').onclick = () => process();
$('search').oninput = render;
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
		$('status').textContent = 'Could not clear server memory.';
	} finally {
		setBusy(false);
	}
};
window.addEventListener('pagehide', () => {
	data = null;
	words = [];
	$('view').replaceChildren();
	$('diagnostics').replaceChildren();
});
render();
process();
