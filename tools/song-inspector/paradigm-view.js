// Presentation of supported inflections only. No provider calls or grammar inference.
(function (root) {
	root.paradigmView = { create };
	function create({ el, add, button, table, pill, reading }) {
		const dialog = el('dialog', undefined, 'forms-dialog');
		dialog.setAttribute('aria-label', 'Word forms');
		const heading = el('div', undefined, 'token-dialog-heading');
		const title = el('h2');
		const close = button('Close', () => dialog.close());
		const body = el('div', undefined, 'token-dialog-body');
		heading.append(title, close);
		dialog.append(heading, body);
		document.body.append(dialog);
		let anchor;
		dialog.addEventListener('close', () => {
			body.replaceChildren();
			anchor?.focus({ preventScroll: true });
		});
		dialog.addEventListener('click', (e) => {
			if (e.target === dialog) dialog.close();
		});
		function open(p, trigger) {
			anchor = trigger;
			title.textContent = `${p.lemma} · ${p.partOfSpeech === 'VERB' ? 'Conjugations' : 'Inflections'}`;
			body.replaceChildren(pill('UniMorph', `Dataset ${p.version}`));
			const evidence = el('section', undefined, 'form-analysis');
			evidence.hidden = true;
			const records = p.forms.flatMap((f) => [
				...f.analyses.map((a) => ({ form: f.form, analysis: a })),
				...f.unmappedAnalyses.map((native) => ({ form: f.form, native })),
			]);
			function cell(rows) {
				const host = el('div', undefined, 'matrix-forms');
				if (!rows.length) return el('span', '—', 'muted');
				for (const form of new Set(rows.map((r) => r.form))) {
					const b = button(form, () => {
						evidence.hidden = false;
						evidence.replaceChildren(
							button('Close analysis', () => {
								evidence.hidden = true;
							}),
							el('h3', form),
						);
						for (const r of rows.filter((r) => r.form === form))
							evidence.append(
								reading(r.analysis, [
									{ tool: 'UNIMORPH', native: r.native || r.analysis?.native, version: p.version },
								]),
							);
						evidence.scrollIntoView({ block: 'nearest' });
					});
					b.className = 'conjugated-form';
					host.append(b);
				}
				return host;
			}
			if (p.partOfSpeech !== 'VERB') {
				body.append(
					table(
						['Form', 'Grammar'],
						p.forms.map((f) => [
							f.form,
							add(
								el('div'),
								...f.analyses.map((a) =>
									reading(a, [{ tool: 'UNIMORPH', native: a.native, version: p.version }]),
								),
								...f.unmappedAnalyses.map((n) => el('code', n)),
							),
						]),
					),
					evidence,
				);
			} else {
				const model = grammarView.matrix(records);
				const basics = el('div', undefined, 'nonfinite-summary');
				for (const name of ['Infinitivo', 'Gerundio', 'Participio']) {
					const rows = model.nonfinite.filter((r) => r.section === name);
					if (rows.length)
						basics.append(add(el('div'), el('span', name, 'nonfinite-label'), cell(rows)));
				}
				body.append(basics);
				const renderMatrix = (m, host, title, rowHeader = 'Pronombre') => {
					if (!m.rows.length) return;
					const t = table(
						[rowHeader, ...m.columns],
						m.rows.map((r) => [r.subject, ...r.cells.map(cell)]),
					);
					t.classList.add('conjugation-matrix');
					host.append(
						add(
							el('section', undefined, 'conjugation-section'),
							el('h3', title),
							add(el('div', undefined, 'conjugation-scroll'), t),
						),
					);
				};
				for (const matrix of model.tables) renderMatrix(matrix, body, matrix.title);
				if (model.attached.length) {
					const section = el('section', undefined, 'attached-conjugations');
					section.append(el('h3', 'Formas con pronombres adjuntos'));
					const select = el('select');
					select.setAttribute('aria-label', 'Pronombre adjunto');
					const all = el('option', 'Todos los pronombres');
					all.value = 'all';
					select.append(all);
					for (const [key, label] of new Map(
						model.attached.map((r) => [grammarView.pronounKey(r), grammarView.pronounLabel(r)]),
					)) {
						const option = el('option', label);
						option.value = key;
						select.append(option);
					}
					const host = el('div');
					const draw = () => {
						host.replaceChildren();
						const grids = grammarView.attachedMatrices(
							model.attached.filter(
								(r) => select.value === 'all' || grammarView.pronounKey(r) === select.value,
							),
						);
						for (const m of grids.tables) renderMatrix(m, host, m.title);
						renderMatrix(grids.impersonal, host, 'Formas sin persona verbal', 'Pronombre adjunto');
					};
					select.onchange = draw;
					section.append(select, host);
					draw();
					body.append(section);
				}
				if (model.other.length)
					body.append(
						el('h3', 'Other forms'),
						table(
							['Form', 'Source analysis'],
							model.other.map((r) => [
								cell([r]),
								reading(r.analysis, [{ tool: 'UNIMORPH', native: r.native, version: p.version }]),
							]),
						),
					);
				body.append(evidence);
			}
			dialog.showModal();
			body.scrollTop = 0;
			close.focus();
		}
		return {
			open,
			reset() {
				if (dialog.open) dialog.close();
			},
		};
	}
})(globalThis);
