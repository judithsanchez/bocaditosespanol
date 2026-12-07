let data,
	mode = 'changes',
	lastSignature;
const $ = (id) => document.getElementById(id);
const el = (tag, text, cls) => {
	const n = document.createElement(tag);
	if (text !== undefined) n.textContent = text;
	if (cls) n.className = cls;
	return n;
};
function lines(host, values, empty = 'None') {
	if (!values.length) {
		host.append(el('p', empty, 'muted'));
		return;
	}
	const ul = el('ul');
	for (const v of values) ul.append(el('li', v));
	host.append(ul);
}
function render() {
	if (!data) return;
	$('status').textContent =
		data.state + (data.error ? ' · ' + data.error : '') + ' · Proposals only; no dictionary writes';
	$('counts').textContent = data.counts.originalForms
		? `${data.counts.originalForms} original forms · ${data.counts.lookupStrings} lookup strings · ${data.counts.targeted} targeted lexical gaps · ${data.counts.broadIdentities} broader lexical identities`
		: '';
	for (const key of ['changes', 'review', 'payload'])
		$(key).setAttribute('aria-pressed', String(mode === key));
	const host = $('content');
	host.replaceChildren();
	const q = $('search').value.toLocaleLowerCase('es').trim();
	if (mode === 'changes') {
		for (const row of data.rows ?? []) {
			if (q && !JSON.stringify([row.word, row.after.map((i) => i.lemma)]).includes(q)) continue;
			const a = el('article');
			a.append(el('h2', row.word));
			if (row.outcome === 'NON_LEXICAL') {
				a.append(el('p', 'Sonnet marked this as a vocalization. No dictionary lookup needed.'));
				host.append(a);
				continue;
			}
			const grid = el('div', undefined, 'grid');
			const before = el('section');
			before.append(el('h3', 'Before'));
			lines(before, row.before.identities, 'No lexical identity');
			lines(before, row.before.meanings, 'No English meanings');
			const identity = el('section');
			identity.append(el('h3', 'Sonnet recovery'));
			for (const c of row.identityProposals)
				identity.append(
					el('p', c.standardForm + ' → ' + c.lemma),
					el('small', c.kind + ' · ' + c.partOfSpeech),
				);
			const after = el('section');
			after.append(el('h3', 'Non-AI followup'));
			for (const i of row.after) {
				const box = el('div', undefined, 'entry');
				box.append(
					el(
						'small',
						i.matchesRecovery
							? 'Matches Sonnet identity'
							: 'Other standalone reading · not assigned to the original token',
					),
				);
				box.append(
					el(
						'strong',
						i.lemma + ' · ' + i.partOfSpeech + (i.kind === 'PROPER_NAME' ? ' · name' : ''),
					),
					el('small', 'Kaikki · ' + i.state),
				);
				lines(box, i.meanings, 'No lexical meanings from this source');
				if (i.frequency.spanish.length)
					box.append(
						el(
							'p',
							'ELELex normalized frequency: ' +
								i.frequency.spanish.map((x) => x.total.normalizedFrequency).join(' / '),
						),
					);
				else box.append(el('small', 'No Spanish frequency measurement'));
				if (i.frequency.englishProxy.length)
					box.append(
						el(
							'small',
							'English proxies: ' +
								[...new Set(i.frequency.englishProxy.map((x) => x.englishLemma))].join(', '),
						),
					);
				after.append(box);
			}
			if (!row.after.length) after.append(el('p', 'No lexical entries found.'));
			grid.append(before, identity, after);
			a.append(grid);
			a.append(el('p', row.addedMeanings.length + ' newly available meanings', 'badge'));
			if (row.providerIssues.length) {
				a.append(el('h3', 'Still needs source checks'));
				lines(a, row.providerIssues);
			}
			const proposed = data.aiResults
				.flatMap((r) => (r.state === 'complete' ? (r.output?.items ?? []) : []))
				.filter((i) => row.reviewTargetIds.includes(i.targetId));
			if (proposed.length) {
				a.append(el('h3', 'AI followup proposals'));
				for (const r of proposed) {
					lines(
						a,
						r.senses.flatMap((s) => s.englishMeanings),
						'No additional meanings proposed',
					);
					lines(
						a,
						r.flags.map((f) => f.explanation),
						'No review flags',
					);
				}
			}
			host.append(a);
		}
	} else if (mode === 'review') {
		if (data.finalLookups) {
			const final = el('article');
			final.append(el('h2', 'Final non-AI lookup'));
			for (const f of data.finalLookups.forms) {
				if (q && !f.form.includes(q)) continue;
				final.append(el('h3', f.form));
				lines(
					final,
					f.candidates.flatMap((c) => c.englishMeanings),
					'No meanings found',
				);
			}
			host.append(final);
		}
		if (!data.aiResults.length) host.append(el('p', 'The targeted check has not run yet.'));
		for (const run of data.aiResults) {
			const a = el('article');
			a.append(
				el('h2', run.kind === 'targeted' ? 'Targeted gap check' : 'Broader review'),
				el(
					'p',
					run.state +
						' · Codex GPT 6.1 Sol low' +
						(run.durationMs ? ' · ' + (run.durationMs / 1000).toFixed(1) + ' s' : ''),
				),
			);
			if (run.error) a.append(el('p', run.error));
			for (const item of run.output?.items ?? []) {
				const target = run.input.items.find((i) => i.target.targetId === item.targetId)?.target;
				if (q && !target?.lemma.includes(q)) continue;
				a.append(el('h3', target?.lemma + ' · ' + target?.partOfSpeech), el('small', item.outcome));
				for (const s of item.senses) {
					a.append(el('strong', s.englishMeanings.join(' / ')), el('p', s.definitionEnglish));
					lines(a, s.usageNotes, '');
				}
				if (item.estimates)
					a.append(
						el(
							'p',
							`AI estimate: ${item.estimates.learnerLevel} · ${item.estimates.commonness} — ${item.estimates.rationale}`,
						),
					);
				for (const f of item.flags) a.append(el('p', f.explanation));
			}
			host.append(a);
		}
	} else {
		host.append(
			el(
				'p',
				`${data.broadBatches?.length ?? 0} batches. Lemmas/POS, existing meanings and measured frequency evidence; no song sentences or conjugation tables. AI commonness remains an estimate.`,
			),
		);
		const prompt = el('details');
		prompt.append(el('summary', 'Review prompt'), el('pre', data.prompt ?? ''));
		host.append(prompt);
		for (const batch of data.broadBatches ?? [])
			for (const item of batch.items) {
				if (q && !item.target.lemma.includes(q)) continue;
				const a = el('article');
				a.append(el('h2', item.target.lemma + ' · ' + item.target.partOfSpeech));
				a.append(
					el(
						'p',
						item.existingMeanings.length +
							' existing senses · Spanish frequency: ' +
							item.frequencyEvidence.spanishState,
					),
				);
				const details = el('details');
				details.append(
					el('summary', 'Exact AI input for this identity'),
					el('pre', JSON.stringify(item, null, 2)),
				);
				a.append(details);
				host.append(a);
			}
	}
}
for (const key of ['changes', 'review', 'payload'])
	$(key).onclick = () => {
		mode = key;
		render();
	};
$('search').oninput = render;
async function refresh() {
	try {
		const next = await fetch('/data', { cache: 'no-store' }).then((r) => r.json());
		const signature = JSON.stringify(next);
		data = next;
		if (signature !== lastSignature) {
			lastSignature = signature;
			render();
		}
	} catch {
		$('status').textContent = 'Followup server unavailable';
	}
	setTimeout(refresh, 2500);
}
refresh();
