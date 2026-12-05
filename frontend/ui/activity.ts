import type { SongResponse } from '../../lib/contracts/song/song-response';
import type { ActivityResponse } from '../../lib/contracts/activity/response';
import type { ActivityWordTrue } from '../../lib/contracts/activity/available-word';
import { button, element, logo } from './dom';

// Presentation state only. Domain data comes directly from the shared contracts.
type SupportingView = 'none' | 'translation' | 'literal' | 'context';

export function activity(song: SongResponse, data: ActivityResponse) {
	let index = 0;
	let view: SupportingView = 'none';
	let activeWord: HTMLButtonElement | null = null;
	let disposed = false;
	let frame = 0;
	const page = element('div', 'activity');
	const header = element('header', 'activity-header');
	const credit = element('h1', 'song-credit');
	const title = element('span', '', song.title);
	title.lang = 'es';
	credit.append(title);
	header.append(logo(), credit);
	const navigation = element('nav', 'sentence-navigation');
	navigation.setAttribute('aria-label', 'Sentences');
	const previous = button('←', '', () => navigate(-1));
	previous.setAttribute('aria-label', 'Previous sentence');
	previous.setAttribute('aria-keyshortcuts', 'ArrowLeft');
	previous.title = 'Previous sentence (←)';
	const counter = element('span', 'sentence-counter');
	counter.setAttribute('aria-live', 'polite');
	counter.setAttribute('aria-atomic', 'true');
	const next = button('→', '', () => navigate(1));
	next.setAttribute('aria-label', 'Next sentence');
	next.setAttribute('aria-keyshortcuts', 'ArrowRight');
	next.title = 'Next sentence (→)';
	navigation.append(previous, counter, next);

	const main = element('main', 'reading');
	const content = element('div', 'reading-content');
	const lyric = element('p', 'lyric');
	lyric.lang = 'es';
	const support = element('p', 'support');
	support.id = 'supporting-content';
	content.append(lyric, support);
	const fitMessage = element(
		'p',
		'fit-message',
		'This sentence needs a little more screen space. Try a taller window or return to songs.',
	);
	fitMessage.setAttribute('role', 'status');
	fitMessage.hidden = true;
	main.append(content, fitMessage);

	const footer = element('div', 'toggles');
	footer.setAttribute('role', 'group');
	footer.setAttribute('aria-label', 'Reading options');
	const controls = (['translation', 'literal', 'context'] as const).map((part) => {
		const control = button('', '', () => {
			closeHint(false);
			view = view === part ? 'none' : part;
			render();
		});
		control.setAttribute('role', 'switch');
		control.setAttribute('aria-controls', support.id);
		const track = element('span', 'switch');
		track.setAttribute('aria-hidden', 'true');
		const label = part[0].toUpperCase() + part.slice(1);
		control.append(track, document.createTextNode(label));
		footer.append(control);
		return { part, control, label };
	});
	// The root emergency state also handles oversized metadata / extreme text sizes.
	const emergency = element('section', 'space-needed');
	emergency.hidden = true;
	const back = element('a', 'text-link', 'Return to songs');
	back.href = '#/songs';
	emergency.append(
		element('p', '', 'A little more screen space is needed to read this song.'),
		back,
	);

	const backdrop = element('div', 'hint-backdrop');
	backdrop.hidden = true;
	backdrop.setAttribute('aria-hidden', 'true');
	backdrop.addEventListener('click', () => closeHint());
	const help = element(
		'p',
		'sr-only',
		'Press Enter or Escape, or click anywhere, to close. Tab moves to the next word or control; Shift+Tab moves back.',
	);
	help.id = 'meaning-help';
	help.hidden = true;
	const panel = element('section', 'meaning-panel');
	panel.id = 'word-meanings';
	panel.hidden = true;
	panel.tabIndex = -1;
	panel.setAttribute('role', 'dialog');
	panel.setAttribute('aria-modal', 'false');
	panel.setAttribute('aria-labelledby', 'meaning-heading');
	panel.setAttribute('aria-describedby', help.id);
	panel.setAttribute('aria-keyshortcuts', 'Enter Escape');
	panel.addEventListener('click', () => closeHint());
	page.append(header, navigation, main, footer, emergency, backdrop, help, panel);

	function closeHint(restoreFocus = true) {
		const trigger = activeWord;
		activeWord = null;
		panel.hidden = true;
		backdrop.hidden = true;
		page.classList.remove('word-open');
		trigger?.setAttribute('aria-expanded', 'false');
		if (restoreFocus && trigger?.isConnected) trigger.focus({ preventScroll: true });
	}

	function showHint(word: ActivityWordTrue, trigger: HTMLButtonElement) {
		if (activeWord === trigger) return closeHint();
		closeHint(false);
		activeWord = trigger;
		trigger.setAttribute('aria-expanded', 'true');
		panel.replaceChildren();
		const parts = [...new Set(word.entries.map((entry) => entry.partOfSpeech.toLowerCase()))];
		const heading = element('div', 'panel-top', `${word.surface} · ${parts.join(' / ')}`);
		heading.id = 'meaning-heading';
		panel.append(heading);
		for (const entry of word.entries) {
			for (const sense of entry.senses) {
				const row = element('div', 'hint-row');
				const lemma = element('span', '', entry.lemma);
				lemma.lang = 'es';
				row.append(element('strong', '', sense.englishTranslations.join('; ')), lemma);
				panel.append(row);
			}
		}
		panel.hidden = false;
		backdrop.hidden = false;
		page.classList.add('word-open');
		// Do not clip a dictionary entry if a future source supplies more senses than fit.
		if (panel.getBoundingClientRect().height > page.clientHeight - 40) {
			panel.replaceChildren(
				heading,
				element(
					'p',
					'',
					'These meanings need more screen space. Press Enter or Escape, or tap anywhere, to return.',
				),
			);
		}
		// Also expose dismissal as a native action for screen-reader/touch users.
		const dismiss = button('Close word meanings', 'sr-only focus-reveal');
		panel.append(dismiss);
		panel.focus({ preventScroll: true });
	}

	function navigate(delta: number) {
		const destination = Math.max(0, Math.min(data.sentences.length - 1, index + delta));
		if (destination === index) return;
		const restoreFocus =
			lyric.contains(document.activeElement) || panel.contains(document.activeElement);
		closeHint(false);
		index = destination;
		render();
		if (restoreFocus) credit.focus({ preventScroll: true });
		// A disabled control cannot retain useful keyboard focus at either boundary.
		if (document.activeElement === next && next.disabled) previous.focus();
		if (document.activeElement === previous && previous.disabled) next.focus();
	}

	function render() {
		const sentence = data.sentences[index];
		const supporting = {
			translation: sentence.naturalEnglish,
			literal: sentence.literalEnglish,
			context: sentence.learningInsight?.text ?? null,
		};
		const highlighted = view !== 'translation' && view !== 'literal';
		page.classList.toggle('with-highlights', highlighted);
		lyric.replaceChildren();
		// Use occurrence spans, never surface-text matching; repeated words can differ.
		const words = data.words
			.filter(
				(word): word is ActivityWordTrue =>
					word.sentenceId === sentence.sentenceId && word.available,
			)
			.sort((a, b) => a.start - b.start);
		let offset = 0;
		for (const word of words) {
			// Conservatively ignore overlapping hints; the complete sentence still renders.
			if (word.start < offset) continue;
			lyric.append(document.createTextNode(sentence.content.slice(offset, word.start)));
			const trigger = button('', 'word-trigger');
			trigger.append(element('mark', '', word.surface));
			trigger.setAttribute('aria-label', `Meanings of ${word.surface}`);
			trigger.setAttribute('aria-expanded', 'false');
			trigger.setAttribute('aria-haspopup', 'dialog');
			trigger.setAttribute('aria-controls', panel.id);
			trigger.addEventListener('click', () => showHint(word, trigger));
			lyric.append(trigger);
			offset = word.end;
		}
		lyric.append(document.createTextNode(sentence.content.slice(offset)));
		support.hidden = view === 'none' || !supporting[view];
		support.textContent = view === 'none' ? '' : (supporting[view] ?? '');
		support.className = `support ${view}`;
		for (const { part, control, label } of controls) {
			control.disabled = !supporting[part];
			control.setAttribute('aria-checked', String(view === part && !control.disabled));
			control.setAttribute(
				'aria-label',
				control.disabled ? `${label} unavailable for this sentence` : label,
			);
		}
		counter.textContent = `${index + 1} / ${data.sentences.length}`;
		previous.disabled = index === 0;
		next.disabled = index === data.sentences.length - 1;
		checkFit();
	}

	function checkFit() {
		cancelAnimationFrame(frame);
		frame = requestAnimationFrame(() => {
			if (disposed || !page.isConnected) return;
			page.classList.remove('needs-space');
			content.hidden = false;
			fitMessage.hidden = true;
			emergency.hidden = true;
			const available = main.clientHeight - 32;
			const fits = content.getBoundingClientRect().height <= available;
			content.hidden = !fits;
			fitMessage.hidden = fits;
			if (!fits) closeHint(false);
			if (
				fitMessage.scrollHeight > available ||
				page.scrollHeight > page.clientHeight + 1 ||
				page.scrollWidth > page.clientWidth + 1
			) {
				closeHint(false);
				page.classList.add('needs-space');
				emergency.hidden = false;
			}
			if (!panel.hidden && panel.getBoundingClientRect().height > page.clientHeight - 40)
				closeHint();
		});
	}

	function keyboard(event: KeyboardEvent) {
		if ((event.key === 'Escape' || event.key === 'Enter') && !panel.hidden) {
			event.preventDefault();
			closeHint();
			return;
		}
		if (event.key === 'Tab' && panel.contains(document.activeElement)) {
			// Restore the trigger before the browser's normal Tab action. This moves
			// directly to its next/previous control instead of trapping focus here.
			closeHint();
		}
		if (
			(event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') ||
			event.defaultPrevented ||
			event.altKey ||
			event.ctrlKey ||
			event.metaKey ||
			event.shiftKey ||
			event.isComposing ||
			!page.isConnected
		)
			return;
		const target = event.target;
		if (
			target instanceof HTMLElement &&
			(target.isContentEditable || target.closest('input, textarea, select'))
		)
			return;
		event.preventDefault();
		navigate(event.key === 'ArrowRight' ? 1 : -1);
	}
	function focusOutside(event: FocusEvent) {
		if (
			event.target instanceof Node &&
			!panel.contains(event.target) &&
			event.target !== activeWord
		)
			closeHint(false);
	}
	document.addEventListener('keydown', keyboard);
	document.addEventListener('focusin', focusOutside);
	const resize = new ResizeObserver(checkFit);
	resize.observe(page);
	resize.observe(header);
	render();
	return {
		page,
		dispose() {
			disposed = true;
			cancelAnimationFrame(frame);
			resize.disconnect();
			document.removeEventListener('keydown', keyboard);
			document.removeEventListener('focusin', focusOutside);
		},
	};
}
