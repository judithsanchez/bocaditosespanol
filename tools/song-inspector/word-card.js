// Compact presentation; raw reports and occurrence metadata remain transient backend evidence.
(function (root) {
	root.wordCards = { create };
	function create({ el, add, button, getData, reload }) {
		const pretty = (s) =>
			String(s)
				.replace(/([a-z])([A-Z])/g, '$1 $2')
				.replaceAll('_', ' ')
				.toLowerCase()
				.replace(/^./, (c) => c.toUpperCase());
		const pill = (text, title = '', kind = '') => {
			const p = el('span', text, `pill ${kind}`);
			if (title) p.title = title;
			return p;
		};
		function table(headers, rows) {
			const t = el('table', undefined, 'data-table'),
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
				const r = el('tr');
				for (const v of values) {
					const c = el('td');
					c.append(v instanceof Node ? v : document.createTextNode(String(v ?? '—')));
					r.append(c);
				}
				body.append(r);
			}
			t.append(body);
			return t;
		}
		function fields(grammar) {
			const host = el('dl', undefined, 'grammar-facts');
			const unknown = [];
			function append(label, v) {
				if (Array.isArray(v)) {
					v.forEach((item, i) => {
						if (typeof item === 'object') {
							for (const [k, value] of Object.entries(item))
								append(`${label} ${i + 1} · ${pretty(k)}`, value);
						} else append(label, item);
					});
					return;
				}
				const state = typeof v === 'object' && v ? v.state : 'KNOWN';
				if (state === 'NOT_APPLICABLE') return;
				if (state === 'UNKNOWN') {
					unknown.push(label);
					return;
				}
				const value = state === 'UNKNOWN' ? 'Unknown' : typeof v === 'object' && v ? v.value : v;
				host.append(
					el('dt', label),
					el(
						'dd',
						typeof value === 'boolean' ? (value ? 'Yes' : 'No') : pretty(value),
						state === 'UNKNOWN' ? 'muted' : '',
					),
				);
			}
			for (const [key, value] of Object.entries(grammar))
				if (key !== 'partOfSpeech') append(pretty(key), value);
			const wrapper = el('div');
			if (host.childNodes.length) wrapper.append(host);
			if (unknown.length)
				wrapper.append(
					pill(
						`${unknown.length} unknown field${unknown.length === 1 ? '' : 's'}`,
						unknown.join(' · '),
					),
				);
			return wrapper;
		}
		function reading(analysis, sources) {
			const host = el('div', undefined, 'grammar-reading');
			const provenance = el('div', undefined, 'source-line');
			for (const source of new Map(sources.map((s) => [`${s.tool}:${s.version}`, s])).values())
				provenance.append(
					pill(
						source.tool === 'APERTIUM'
							? 'Apertium'
							: source.tool === 'UNIMORPH'
								? 'UniMorph'
								: source.tool,
						source.version || '',
						'source-pill',
					),
				);
			host.append(provenance);
			if (analysis)
				for (const c of analysis.components) {
					host.append(
						el('h4', `${c.lemma} · ${pretty(c.grammar.partOfSpeech)}`),
						fields(c.grammar),
					);
					if (c.unmappedTags?.length)
						host.append(pill('Unmapped tags', c.unmappedTags.join(' · '), 'warning-pill'));
					if (c.conflictingTags?.length)
						host.append(pill('Conflicting tags', c.conflictingTags.join(' · '), 'warning-pill'));
				}
			for (const native of new Set(sources.map((s) => s.native).filter(Boolean))) {
				const code = el('code', native, 'native-reading');
				code.title = 'Original source analysis';
				host.append(code);
			}
			return host;
		}
		const forms = paradigmView.create({ el, add, button, table, pill, reading });
		function occurrences(group) {
			const host = el('div', undefined, 'occurrences');
			const data = getData();
			for (const o of group.occurrences) {
				const s = data.source.sentences.find((s) => s.sentenceId === o.sentenceId);
				if (!s) continue;
				const line = el('p', undefined, 'occurrence-line');
				line.lang = 'es';
				line.append(
					document.createTextNode(s.content.slice(0, o.start)),
					el('mark', s.content.slice(o.start, o.end)),
					document.createTextNode(s.content.slice(o.end)),
				);
				host.append(line);
			}
			return host;
		}
		function section(title, source) {
			const s = el('section', undefined, 'word-section');
			const h = el('div', undefined, 'section-heading');
			h.append(el('h3', title));
			if (source) h.append(pill(source, '', 'source-pill'));
			s.append(h);
			return s;
		}
		function wordCard(group) {
			const data = getData(),
				card = el('article', undefined, 'word-card');
			card.dataset.word = group.key;
			const heading = add(
				el('div', undefined, 'word-heading'),
				el('h2', group.key),
				pill(`${group.occurrences.length} occurrence${group.occurrences.length === 1 ? '' : 's'}`),
			);
			for (const state of new Set(group.morphology.map((m) => m.state)))
				heading.append(
					pill(
						pretty(state),
						'Grammar analysis status',
						state === 'ANALYZED' ? 'status-pill' : 'warning-pill',
					),
				);
			card.append(heading);
			const clarification = data.clarification?.forms.find((f) => f.form === group.key);
			if (clarification) {
				const labels = {
					MISSING_REQUIRED: 'Missing required lexical information',
					CONTEXT_SELECTION: 'Needs contextual selection',
					EVIDENCE_DISAGREEMENT: 'Potential source disagreement',
					MARKED_FORM: 'Marked spelling to review',
					UNMAPPED_ANALYSIS: 'Unmapped analysis to review',
					PROVIDER_RETRY: 'Provider retry needed',
					NOT_CHECKED: 'Not fully checked',
				};
				card.append(
					el(
						'p',
						clarification.minimumReady
							? 'POS and English meanings available'
							: 'Missing: ' + clarification.missing.map((x) => pretty(x)).join(', '),
					),
				);
				for (const reason of clarification.reasons) card.append(pill(labels[reason]));
				const seenParts = new Set();
				for (const d of clarification.decompositions || []) {
					const parts = d.components.map((c) => c.lemma).join(' + ');
					if (seenParts.has(parts)) continue;
					seenParts.add(parts);
					card.append(el('p', 'Recognized components: ' + parts));
				}
			}

			const columns = el('div', undefined, 'word-columns'),
				grammar = section('Grammar'),
				meanings = section('English meanings', 'Kaikki');
			const unique = new Map();
			for (const m of group.morphology)
				for (const s of m.sources) {
					for (const a of s.analyses) {
						const k = JSON.stringify(
							a.components.map((c) => ({
								lemma: c.lemma,
								grammar: c.grammar,
								unmappedTags: c.unmappedTags,
								conflictingTags: c.conflictingTags || [],
							})),
						);
						if (!unique.has(k)) unique.set(k, { analysis: a, sources: [] });
						unique.get(k).sources.push({ tool: s.tool, native: a.native, version: s.version });
					}
					for (const native of s.unmappedAnalyses || [])
						unique.set(`${s.tool}:${native}`, {
							sources: [{ tool: s.tool, native, version: s.version }],
						});
				}
			for (const r of unique.values()) grammar.append(reading(r.analysis, r.sources));
			if (!unique.size) grammar.append(el('p', 'No grammar available yet.', 'muted'));
			let count = 0;
			for (const { row } of group.dictionary) {
				if (!row.entries.length) continue;
				for (const entry of row.entries) {
					const selected = wordView.dictionarySections(entry);
					for (const sense of selected.references) {
						const targets = sense.references
							.map((r) => `${r.kind === 'FORM_OF' ? 'Form of' : 'Variant of'} ${r.word}`)
							.join(' · ');
						grammar.append(
							add(
								el('div', undefined, 'reference-line'),
								pill('Kaikki', '', 'source-pill'),
								pill(
									`${entry.word} · ${targets || 'Word reference'}`,
									[...sense.englishGlosses, ...sense.tags, ...sense.rawTags, ...sense.topics].join(
										' · ',
									),
								),
							),
						);
					}
					if (!selected.meanings.length) continue;
					const block = el('div', undefined, 'meaning-group');
					block.append(
						el('h4', `${entry.word} · ${pretty(entry.partOfSpeech || entry.nativePos)}`),
					);
					const list = el('ol');
					for (const sense of selected.meanings) {
						const li = el('li');
						for (const gloss of sense.englishGlosses) li.append(el('p', gloss));
						const labels = [...new Set([...sense.tags, ...sense.rawTags, ...sense.topics])];
						if (labels.length)
							li.append(add(el('div', undefined, 'sense-labels'), ...labels.map((l) => pill(l))));
						if (sense.references.length)
							li.append(
								el(
									'p',
									sense.references
										.map(
											(r) =>
												`${r.kind === 'FORM_OF' ? 'Form of' : 'Variant of'} ${r.word}${r.extra ? ` · ${r.extra}` : ''}`,
										)
										.join(' · '),
									'muted',
								),
							);
						if (li.childNodes.length) {
							list.append(li);
							count++;
						}
					}
					block.append(list);
					if (selected.forms.length) {
						const label = ['VERB', 'NOUN', 'ADJECTIVE'].includes(entry.partOfSpeech)
							? 'dictionary forms'
							: 'spelling variants';
						const b = button(`${selected.forms.length} ${label}`, () =>
							openDictionaryForms({ ...entry, forms: selected.forms }),
						);
						b.className = 'text-button';
						b.title = 'Supplementary Kaikki forms and source tags';
						block.append(b);
					}
					meanings.append(block);
				}
			}
			const failures = group.dictionary.filter(({ row }) => row.state === 'FAILED');
			if (failures.length) {
				const reasons = {
					CONNECTION_TIMEOUT: 'Connection timed out',
					NETWORK_ERROR: 'Connection failed',
					RATE_LIMITED: 'Dictionary is limiting requests',
					HTTP_ERROR: 'Dictionary request failed',
					RESPONSE_TOO_LARGE: 'Dictionary response exceeded the size limit',
					INVALID_RECORDS: 'Dictionary data could not be read',
					SOURCE_UNAVAILABLE: 'Dictionary request failed',
				};
				const note = el('div', undefined, 'lookup-notice');
				note.append(
					pill(
						count ? 'Some meanings not loaded' : 'Meanings not loaded',
						failures
							.map(
								({ row }) =>
									`${row.word}: ${reasons[row.reason] || 'Dictionary request failed'}${row.failure?.httpStatus ? ` (HTTP ${row.failure.httpStatus})` : ''}`,
							)
							.join('\n'),
						'warning-pill',
					),
				);
				const retry = button('Retry', reload);
				retry.className = 'text-button';
				retry.title =
					'Retry failed lookups when their short cooldown has passed; keep successful lookups';
				note.append(retry);
				meanings.append(note);
			} else if (!count)
				meanings.append(
					el(
						'p',
						group.dictionary.some(({ row }) => row.state === 'NOT_FOUND')
							? 'No dictionary entry found.'
							: 'No meanings available yet.',
						'muted',
					),
				);
			const occurrenceSection = section('In this song');
			occurrenceSection.append(occurrences(group));
			columns.append(add(el('div'), grammar, occurrenceSection), meanings);
			card.append(columns);
			const supported = group.paradigms.filter(
				(p) =>
					p.state === 'AVAILABLE' &&
					p.forms.length &&
					['VERB', 'NOUN', 'ADJECTIVE'].includes(p.partOfSpeech),
			);
			if (supported.length) {
				const row = section('Forms', 'UniMorph');
				for (const p of supported) {
					const b = button(
						`${p.lemma} · ${p.partOfSpeech === 'VERB' ? 'Conjugations' : 'Inflections'} (${p.forms.length})`,
						() => forms.open(p, b),
					);
					row.append(b);
				}
				card.append(row);
			}
			const evidence = group.vocabulary?.filter((e) => e.state === 'FOUND') || [];
			if (evidence.length) {
				const vocab = section('Vocabulary frequency', 'ELELex');
				vocab.title =
					'Normalized frequencies in Spanish learning materials, not assigned word levels';
				for (const e of evidence) {
					vocab.append(el('h4', `${e.lemma} · ${pretty(e.partOfSpeech)}`));
					for (const row of e.rows) {
						const t = table(
							['', 'A1', 'A2', 'B1', 'B2', 'C1', 'Total'],
							[
								[
									'Frequency',
									...['A1', 'A2', 'B1', 'B2', 'C1', 'total'].map(
										(l) => row.distribution[l].normalizedFrequency,
									),
								],
								[
									'Documents',
									...['A1', 'A2', 'B1', 'B2', 'C1', 'total'].map(
										(l) => row.distribution[l].documentCount,
									),
								],
							],
						);
						t.title = `ELELex · ${row.nativeTag} · source row ${row.sourceRow}`;
						vocab.append(add(el('div', undefined, 'table-scroll'), t));
					}
				}
				card.append(vocab);
			}
			for (const proxy of group.englishProxies || []) {
				const box = section('English vocabulary proxy', 'EFLLex');
				box.append(el('h4', `${proxy.lemma} · ${pretty(proxy.partOfSpeech)} · No ELELex match`));
				if (!proxy.candidates.length)
					box.append(
						el(
							'p',
							proxy.state === 'SOURCE_UNAVAILABLE'
								? 'English dataset unavailable. Run setup:vocabulary.'
								: 'No whole dictionary gloss with matching English part of speech found.',
							'muted',
						),
					);
				for (const candidate of proxy.candidates) {
					box.append(
						el('h4', `${proxy.lemma} → ${candidate.englishLemma}`),
						el('span', 'English evidence · candidate', 'pill'),
					);
					const explanation = el(
						'p',
						`Kaikki gloss: “${candidate.sourceGloss}” · matching part of speech`,
						'muted',
					);
					explanation.title = `Entry ${candidate.dictionaryEntryKey} · sense ${candidate.dictionarySenseKey} · EFLLex row ${candidate.sourceRow} (${candidate.nativeTag})`;
					box.append(explanation);
					box.append(
						add(
							el('div', undefined, 'table-scroll'),
							table(
								['', 'A1', 'A2', 'B1', 'B2', 'C1', 'Total'],
								[
									[
										'Frequency',
										...['A1', 'A2', 'B1', 'B2', 'C1', 'total'].map(
											(l) => candidate.distribution[l].normalizedFrequency,
										),
									],
									[
										'Documents',
										...['A1', 'A2', 'B1', 'B2', 'C1', 'total'].map(
											(l) => candidate.distribution[l].documentCount,
										),
									],
								],
							),
						),
					);
				}
				box.append(
					el(
						'p',
						'English learning-material frequencies; Spanish level remains unassigned.',
						'muted',
					),
				);
				card.append(box);
			}
			return card;
		}
		const dictionaryDialog = el('dialog', undefined, 'forms-dialog'),
			dictionaryBody = el('div', undefined, 'token-dialog-body');
		dictionaryDialog.setAttribute('aria-label', 'Dictionary forms');
		dictionaryDialog.append(
			add(
				el('div', undefined, 'token-dialog-heading'),
				el('h2', 'Dictionary forms'),
				button('Close', () => dictionaryDialog.close()),
			),
			dictionaryBody,
		);
		document.body.append(dictionaryDialog);
		dictionaryDialog.addEventListener('close', () => dictionaryBody.replaceChildren());
		function openDictionaryForms(entry) {
			dictionaryBody.replaceChildren(
				el('h3', `${entry.word} · ${pretty(entry.partOfSpeech || entry.nativePos)}`),
				pill('Kaikki', '', 'source-pill'),
				table(
					['Form', 'Tags'],
					entry.forms.map((f) => [f.form, [...f.tags, ...f.rawTags].join(' · ')]),
				),
			);
			dictionaryDialog.showModal();
			dictionaryBody.scrollTop = 0;
		}
		return {
			wordCard,
			occurrenceContent: occurrences,
			reset() {
				forms.reset();
				if (dictionaryDialog.open) dictionaryDialog.close();
			},
		};
	}
})(globalThis);
