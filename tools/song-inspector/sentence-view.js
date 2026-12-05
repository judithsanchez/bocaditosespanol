// Temporary presentation only. Uses source offsets and existing joined evidence.
(function (root) {
	'use strict';
	root.sentenceView = { create };
	function create({ el, add, button, wordCard }) {
		const tooltip = el('aside', undefined, 'token-tooltip');
		tooltip.id = 'token-preview';
		tooltip.setAttribute('role', 'tooltip');
		tooltip.hidden = true;
		const dialog = el('dialog', undefined, 'token-dialog');
		dialog.setAttribute('aria-labelledby', 'token-title');
		const title = el('h2');
		title.id = 'token-title';
		const close = button('Close', () => dialog.close());
		close.setAttribute('aria-label', 'Close token details');
		const body = el('div', undefined, 'token-dialog-body');
		dialog.append(add(el('div', undefined, 'token-dialog-heading'), title, close), body);
		document.body.append(tooltip, dialog);
		let anchor = null,
			hideTimer,
			returnFocus = null;
		function hide() {
			clearTimeout(hideTimer);
			anchor?.removeAttribute('aria-describedby');
			anchor = null;
			tooltip.hidden = true;
			tooltip.replaceChildren();
		}
		function later() {
			hideTimer = setTimeout(hide, 180);
		}
		tooltip.onpointerenter = () => clearTimeout(hideTimer);
		tooltip.onpointerleave = later;
		function preview(target, occurrence, group) {
			hide();
			if (dialog.open) return;
			anchor = target;
			target.setAttribute('aria-describedby', tooltip.id);
			tooltip.append(
				el('strong', occurrence.surface),
				el('p', 'Definitions / English meanings', 'sense-pos'),
			);
			if (occurrence.displayOnlyReason) {
				tooltip.append(
					el(
						'p',
						`Spanish enrichment skipped: ${occurrence.displayOnlyReason.toLowerCase().replaceAll('_', ' ')}.`,
					),
				);
			} else {
				let count = 0;
				for (const { row, relation } of group.dictionary) {
					for (const entry of row.entries) {
						const glosses = wordView
							.dictionarySections(entry)
							.meanings.flatMap((s) => s.englishGlosses);
						if (!glosses.length) continue;
						tooltip.append(
							el(
								'p',
								`${row.word} · ${entry.partOfSpeech || entry.nativePos} · ${relation}`,
								'muted',
							),
						);
						for (const gloss of glosses.slice(0, 3)) tooltip.append(el('p', gloss));
						count += glosses.length;
						if (count >= 6) break;
					}
					if (count >= 6) break;
				}
				if (!count)
					tooltip.append(el('p', 'No English definition available in the current results.'));
			}
			tooltip.hidden = false;
			const rect = target.getBoundingClientRect();
			const width = tooltip.offsetWidth,
				height = tooltip.offsetHeight;
			tooltip.style.left = `${Math.max(8, Math.min(rect.left, innerWidth - width - 8))}px`;
			const below = rect.bottom + 8;
			tooltip.style.top = `${Math.max(8, below + height <= innerHeight - 8 ? below : rect.top - height - 8)}px`;
		}
		function open(target, occurrence, group) {
			hide();
			returnFocus = target;
			title.textContent = occurrence.surface;
			body.replaceChildren(wordCard(group));
			dialog.showModal();
			body.scrollTop = 0;
			close.focus();
		}
		dialog.addEventListener('close', () => {
			body.replaceChildren();
			title.textContent = '';
			returnFocus?.focus({ preventScroll: true });
			returnFocus = null;
			hide();
		});
		dialog.addEventListener('click', (event) => {
			if (event.target === dialog) dialog.close();
		});
		document.addEventListener('keydown', (event) => {
			if (event.key === 'Escape') hide();
		});
		window.addEventListener('resize', hide);
		window.addEventListener(
			'scroll',
			(event) => {
				if (!tooltip.contains(event.target)) hide();
			},
			true,
		);
		function reset() {
			hide();
			if (dialog.open) dialog.close();
			body.replaceChildren();
		}
		function render(source, words, query, scope) {
			const host = el('div', undefined, 'sentence-list');
			const bySentence = new Map(),
				byOccurrence = new Map();
			for (const group of words)
				for (const occurrence of group.occurrences)
					byOccurrence.set(occurrence.occurrenceId, group);
			for (const occurrence of source.occurrences) {
				if (!bySentence.has(occurrence.sentenceId)) bySentence.set(occurrence.sentenceId, []);
				bySentence.get(occurrence.sentenceId).push(occurrence);
			}
			let matches = 0;
			for (const [index, sentence] of source.sentences.entries()) {
				const section = el('section', undefined, 'sentence-row');
				section.setAttribute('aria-label', `Sentence ${index + 1}`);
				section.append(el('span', String(index + 1).padStart(2, '0'), 'sentence-number'));
				const line = el('p', undefined, 'sentence-text');
				line.lang = 'es';
				let cursor = 0;
				for (const occurrence of (bySentence.get(sentence.sentenceId) || []).sort(
					(a, b) => a.start - b.start,
				)) {
					line.append(document.createTextNode(sentence.content.slice(cursor, occurrence.start)));
					const group = byOccurrence.get(occurrence.occurrenceId);
					const token = button(sentence.content.slice(occurrence.start, occurrence.end), () =>
						open(token, occurrence, group),
					);
					token.className = 'song-token';
					token.dataset.occurrence = occurrence.occurrenceId;
					token.setAttribute('aria-haspopup', 'dialog');
					if (occurrence.displayOnlyReason) token.classList.add('token-skipped');
					if (query.trim() && wordView.matches(group, query, scope)) {
						token.classList.add('token-match');
						matches++;
					}
					token.onpointerenter = () => preview(token, occurrence, group);
					token.onpointerleave = later;
					token.onfocus = () => preview(token, occurrence, group);
					token.onblur = hide;
					line.append(token);
					cursor = occurrence.end;
				}
				line.append(document.createTextNode(sentence.content.slice(cursor)));
				section.append(line);
				host.append(section);
			}
			return { host, matches };
		}
		return { render, reset };
	}
})(globalThis);
