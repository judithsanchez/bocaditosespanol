import type { LearnerActivity } from '../../lib/contracts/api/learner-activity';
// Level-based markers paused 2026-12-06 (owner: results not coherent yet).
// import { isHighlighted, readLevel } from '../data/learner-level';
import { attachYouTube } from './youtube-player';
import type { AdminSong } from '../../lib/contracts/api/song';
import type { AdminActivity } from '../../lib/contracts/api/admin-activity';
import { youtubeVideoIdSchema } from '../../lib/contracts/providers/youtube/video-id';
import { songSource } from '../data/song-source';
import { readPreferences, savePreferences } from '../data/preferences';
import { button, element, logo } from './dom';

// Presentation state only. Domain data comes directly from the shared contracts.
type SupportingView = 'none' | 'translation' | 'literal' | 'context';

export function activity(
	song: Pick<AdminSong, 'title' | 'youtubeVideoId'>,
	data: AdminActivity | LearnerActivity,
) {
	let index = 0;
	let hintRequest = 0;
	let moveMeaning: ((delta: number) => void) | undefined;
	let hintController: AbortController | undefined;
	const preferences = readPreferences();
	let view: SupportingView = preferences.view;
	let activeWord: HTMLButtonElement | null = null;
	let disposed = false;
	let frame = 0;
	let playback: ReturnType<typeof attachYouTube> | undefined;
	let videoVisible = preferences.video;
	let looping = preferences.loop;
	let speed = 1;
	const cues = data.timing?.cues ?? [];
	const sentenceIndexes = new Map(data.sentences.map((s, i) => [s.sentenceId, i]));
	const videoToggle = button('', 'video-toggle', () => {
		const cue = cues.find((c) => c.sentenceId === data.sentences[index].sentenceId);
		videoVisible = !videoVisible;
		savePreferences({ video: videoVisible });
		playback?.setVisible(videoVisible);
		videoToggle.setAttribute('aria-checked', String(videoVisible));
		const video = content.querySelector<HTMLIFrameElement>('.song-video');
		if (video) video.hidden = !videoVisible;
		content.classList.toggle('with-video', videoVisible);
		updateLoop();
		if (videoVisible && cue) playback?.seekPaused(cue.startSeconds);
		checkFit();
	});
	videoToggle.setAttribute('role', 'switch');
	videoToggle.setAttribute('aria-checked', String(videoVisible));
	videoToggle.setAttribute('aria-controls', 'song-video');
	const videoTrack = element('span', 'switch');
	videoTrack.setAttribute('aria-hidden', 'true');
	videoToggle.append(videoTrack, document.createTextNode('Show video'));
	videoToggle.hidden = !youtubeVideoIdSchema.safeParse(song.youtubeVideoId).success;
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
	const loopToggle = button('', 'video-toggle', () => {
		looping = !looping;
		savePreferences({ loop: looping });
		loopToggle.setAttribute('aria-checked', String(looping));
		updateLoop();
	});
	loopToggle.setAttribute('role', 'switch');
	loopToggle.setAttribute('aria-label', 'Loop sentence');
	loopToggle.setAttribute('aria-checked', String(looping));
	const loopTrack = element('span', 'switch');
	loopTrack.setAttribute('aria-hidden', 'true');
	loopToggle.append(loopTrack, document.createTextNode('Loop'));
	loopToggle.hidden = videoToggle.hidden || !cues.length;
	const playbackToggles = element('div', 'playback-toggles');
	playbackToggles.append(videoToggle, loopToggle);
	const sentenceStepper = element('div', 'sentence-stepper');
	const arrows = element('div', 'sentence-arrows');
	arrows.append(previous, counter, next);
	const speeds = element('div', 'playback-speeds');
	speeds.setAttribute('role', 'group');
	speeds.setAttribute('aria-label', 'Playback speed');
	speeds.hidden = videoToggle.hidden;
	const speedButtons = [0.75].map((rate) => {
		const control = button(`${rate}×`, '', () => {
			const slow = speed !== rate;
			savePreferences({ slow });
			playback?.setRate(slow ? rate : 1);
		});
		control.setAttribute('aria-label', `Playback speed ${rate}×`);
		control.setAttribute('aria-pressed', 'false');
		control.disabled = true;
		speeds.append(control);
		return { rate, control };
	});
	sentenceStepper.append(arrows, speeds);
	navigation.append(playbackToggles, sentenceStepper);

	function updateLoop() {
		const cueIndex = cues.findIndex((c) => c.sentenceId === data.sentences[index].sentenceId);
		const start = cues[cueIndex]?.startSeconds;
		const end =
			cues
				.slice(cueIndex + 1)
				.find(
					(c) => c.startSeconds > (start ?? 0) && c.sentenceId !== data.sentences[index].sentenceId,
				)?.startSeconds ?? null;
		loopToggle.disabled = !videoVisible || start === undefined;
		playback?.setLoop(
			looping && !loopToggle.disabled && start !== undefined ? { start, end } : undefined,
		);
	}

	const main = element('main', 'reading');
	const content = element('div', 'reading-content');
	// Keep one player for the activity: sentence and support updates must not reload it.
	const videoId = youtubeVideoIdSchema.safeParse(song.youtubeVideoId);
	if (videoId.success) {
		const video = element('iframe', 'song-video');
		video.id = 'song-video';
		video.hidden = !videoVisible;
		video.title = `YouTube video: ${song.title}`;
		// No player controls: tapping the video plays/pauses; speed and loop stay in the app.
		const params = new URLSearchParams({
			playsinline: '1',
			enablejsapi: '1',
			controls: '0',
			disablekb: '1',
			fs: '0',
			rel: '0',
			iv_load_policy: '3',
			cc_load_policy: '0',
			origin: location.origin,
		});
		video.src = `https://www.youtube-nocookie.com/embed/${videoId.data}?${params}`;
		video.allow = 'encrypted-media';
		video.referrerPolicy = 'strict-origin-when-cross-origin';
		content.append(video);
		content.classList.toggle('with-video', videoVisible);
		playback = attachYouTube(
			video,
			(seconds) => {
				if (disposed || !cues.length) return;
				let active: string | null = null;
				for (const cue of cues) {
					if (cue.startSeconds > seconds) break;
					active = cue.sentenceId;
				}
				const destination =
					seconds < cues[0].startSeconds
						? 0
						: active === null
							? undefined
							: sentenceIndexes.get(active);
				if (destination === undefined || destination === index) return;
				closeHint(false);
				index = destination;
				render();
			},
			() => {
				/* The native player displays playback errors; visibility remains available. */
			},
			(available, current) => {
				speed = current;
				for (const { rate, control } of speedButtons) {
					control.disabled = !available.includes(rate);
					control.setAttribute('aria-pressed', String(current === rate));
				}
			},
		);
		playback.setVisible(videoVisible);
		if (preferences.slow) playback.setRate(speedButtons[0].rate);
		// Start at the first sung line, as switching the video on does.
		const cue = cues.find((c) => c.sentenceId === data.sentences[index].sentenceId);
		if (videoVisible && cue) playback.seekPaused(cue.startSeconds);
	}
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
			savePreferences({ view });
			render();
		});
		control.setAttribute('aria-controls', support.id);
		const dot = element('span', 'radio');
		dot.setAttribute('aria-hidden', 'true');
		const label = part[0].toUpperCase() + part.slice(1);
		control.append(dot, document.createTextNode(label));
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
		'Press Escape or click outside the meaning arrows to close. Enter closes unless a meaning arrow is focused. Left and Right browse meanings. Tab enters the meaning controls; leaving them closes the bubble.',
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
		++hintRequest;
		moveMeaning = undefined;
		hintController?.abort();
		const trigger = activeWord;
		activeWord = null;
		panel.hidden = true;
		backdrop.hidden = true;
		page.classList.remove('word-open');
		trigger?.setAttribute('aria-expanded', 'false');
		if (restoreFocus && trigger?.isConnected) trigger.focus({ preventScroll: true });
	}

	async function showHint(
		word:
			| AdminActivity['sentences'][number]['words'][number]
			| LearnerActivity['sentences'][number]['words'][number],
		trigger: HTMLButtonElement,
	) {
		if (activeWord === trigger) return closeHint();
		playback?.pause();
		closeHint(false);
		const request = hintRequest;
		hintController = new AbortController();
		const { signal } = hintController;
		activeWord = trigger;
		trigger.setAttribute('aria-expanded', 'true');
		const heading = element('div', 'panel-top', word.surface);
		heading.id = 'meaning-heading';
		const body = element('div');
		body.setAttribute('aria-live', 'polite');
		body.setAttribute('aria-busy', 'true');
		body.append(element('p', '', 'Loading meanings…'));
		const dismiss = button('Close word meanings', 'sr-only focus-reveal');
		panel.replaceChildren(heading, body, dismiss);
		panel.hidden = false;
		backdrop.hidden = false;
		page.classList.add('word-open');
		panel.focus({ preventScroll: true });
		try {
			// The local admin API bounds concurrency, so it stays sequential; the learner
			// activity already includes every entry's meanings, read from memory.
			const results = [];
			if (data.audience === 'ADMIN') {
				for (const id of word.entryIds) {
					const entry = await songSource.getEntry(id, signal);
					if (disposed || request !== hintRequest) return;
					results.push(entry);
				}
			} else {
				results.push(
					...(await Promise.all(word.entryIds.map((id) => songSource.getEntry(id, signal)))),
				);
				if (disposed || request !== hintRequest) return;
			}
			const meanings = results.flatMap((entry) =>
				entry.senses.map((sense) => ({
					identity: entry.detail.identity,
					sense,
				})),
			);
			body.setAttribute('aria-busy', 'false');
			if (!meanings.length) {
				body.replaceChildren();
				const recorded = 'recordedToken' in word ? word.recordedToken : null;
				if (word.decompositions.length) {
					for (const { components: parts } of word.decompositions) {
						body.append(element('p', '', parts.map((p) => p.lemma).join(' + ')));
						body.append(
							element(
								'p',
								'',
								'No active accepted meanings are available for these recorded components.',
							),
						);
					}
				} else
					body.append(
						element('p', '', 'No accepted dictionary meanings are saved for this word yet.'),
					);
				if (recorded)
					body.append(
						element(
							'p',
							'',
							`Recorded token: ${recorded.state.toLowerCase()} · ${recorded.origin.toLowerCase()}`,
						),
					);
				if (data.audience === 'ADMIN') {
					const review = element('a', '', 'Review recorded token');
					review.href = '/review.html?song=' + encodeURIComponent(data.songId);
					body.append(review);
				}
				return;
			}
			let meaningIndex = 0;
			const meaningNav = element('nav', 'meaning-navigation');
			meaningNav.setAttribute('aria-label', 'Word meanings');
			// Navigation is the only click exception to the bubble's dismissal behavior.
			meaningNav.addEventListener('click', (event) => event.stopPropagation());
			const before = button('←', '', () => moveMeaning?.(-1));
			before.setAttribute('aria-label', 'Previous meaning');
			const position = element('span');
			position.setAttribute('aria-live', 'polite');
			const after = button('→', '', () => moveMeaning?.(1));
			after.setAttribute('aria-label', 'Next meaning');
			meaningNav.append(before, position, after);
			meaningNav.hidden = meanings.length < 2;
			panel.insertBefore(meaningNav, dismiss);
			const renderMeaning = () => {
				const { identity, sense } = meanings[meaningIndex];
				heading.textContent = `${word.surface}${word.decompositions.length ? ' = ' + word.decompositions.map(({ components }) => components.map((p) => p.lemma).join(' + ')).join(' / ') : ''} · ${identity.partOfSpeech.toLowerCase()}`;
				const row = element('div', 'hint-row');
				const association = word.associations.find((a) => a.entryIds.includes(identity.id));
				const label = association
					? `${word.surface} → ${association.standardForm}${association.state === 'CANDIDATE' ? ' (suggested)' : ''}`
					: identity.lemma;
				const lemma = element('span', '', label);
				lemma.lang = 'es';
				row.append(element('strong', '', sense.englishTranslations.join('; ')), lemma);
				body.replaceChildren(row);
				position.textContent = `${meaningIndex + 1} / ${meanings.length}`;
				before.disabled = meaningIndex === 0;
				after.disabled = meaningIndex === meanings.length - 1;
				if (document.activeElement === before && before.disabled) after.focus();
				if (document.activeElement === after && after.disabled) before.focus();
				if (panel.getBoundingClientRect().height > page.clientHeight - 40) {
					body.replaceChildren(
						element('p', '', 'This meaning needs more screen space. Try a taller window.'),
					);
				}
			};
			moveMeaning = (delta) => {
				meaningIndex = Math.max(0, Math.min(meanings.length - 1, meaningIndex + delta));
				renderMeaning();
			};
			renderMeaning();
		} catch {
			if (disposed || request !== hintRequest) return;
			body.setAttribute('aria-busy', 'false');
			body.replaceChildren(
				element('p', '', 'Couldn’t load meanings. Close and select the word to try again.'),
			);
		}
	}

	function navigate(delta: number) {
		const destination = Math.max(0, Math.min(data.sentences.length - 1, index + delta));
		if (destination === index) return;
		const restoreFocus =
			lyric.contains(document.activeElement) || panel.contains(document.activeElement);
		closeHint(false);
		index = destination;
		updateLoop();
		const cue = cues.find((c) => c.sentenceId === data.sentences[index].sentenceId);
		if (cue) playback?.seek(cue.startSeconds);
		render();
		if (restoreFocus) credit.focus({ preventScroll: true });
		// A disabled control cannot retain useful keyboard focus at either boundary.
		if (document.activeElement === next && next.disabled) previous.focus();
		if (document.activeElement === previous && previous.disabled) next.focus();
	}

	// Learners only get a word bubble when there is an accepted meaning to show and the
	// word is not a cognate they can already guess; the admin view keeps every recorded
	// word tappable for review.
	const meaningful =
		'entries' in data
			? new Set(
					data.entries.filter((e) => e.senses.length && e.cognate !== 'COGNATE').map((e) => e.id),
				)
			: undefined;
	// const level = readLevel();
	function render() {
		updateLoop();
		const sentence = data.sentences[index];
		const supporting = {
			translation: sentence.translation?.contextualTranslation ?? null,
			literal: sentence.translation?.literalTranslation ?? null,
			context: sentence.translation?.contextExplanation ?? null,
		};
		const highlighted = view !== 'translation' && view !== 'literal';
		page.classList.toggle('with-highlights', highlighted);
		lyric.replaceChildren();
		// Use occurrence spans, never surface-text matching; repeated words can differ.
		// Without the underline nothing is tappable: the sentence renders as plain text.
		const words = (highlighted ? sentence.words : [])
			.filter((word) =>
				meaningful
					? word.entryIds.some((id) => meaningful.has(id))
					: word.entryIds.length > 0 || ('recordedToken' in word && word.recordedToken !== null),
			)
			.sort((a, b) => a.start - b.start);
		let offset = 0;
		for (const word of words) {
			// Conservatively ignore overlapping hints; the complete sentence still renders.
			if (
				word.start < offset ||
				word.end <= word.start ||
				sentence.content.slice(word.start, word.end) !== word.surface
			)
				continue;
			lyric.append(document.createTextNode(sentence.content.slice(offset, word.start)));
			const trigger = button('', 'word-trigger');
			// Paused: every meaningful word is marked again, regardless of the learner's level.
			// trigger.append(
			// 	element('mark', isHighlighted(word.level, level) ? '' : 'quiet', word.surface),
			// );
			trigger.append(element('mark', '', word.surface));
			trigger.setAttribute('aria-label', `Meanings of ${word.surface}`);
			trigger.setAttribute('aria-expanded', 'false');
			trigger.setAttribute('aria-haspopup', 'dialog');
			trigger.setAttribute('aria-controls', panel.id);
			trigger.addEventListener('click', () => void showHint(word, trigger));
			lyric.append(trigger);
			offset = word.end;
		}
		lyric.append(document.createTextNode(sentence.content.slice(offset)));
		support.hidden = view === 'none' || !supporting[view];
		support.textContent = view === 'none' ? '' : (supporting[view] ?? '');
		support.className = `support ${view}`;
		for (const { part, control, label } of controls) {
			// Views can be chosen on any sentence; a sentence without that content shows nothing.
			control.setAttribute('aria-pressed', String(view === part));
			control.setAttribute(
				'aria-label',
				supporting[part] ? label : `${label} unavailable for this sentence`,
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
			playback?.setVisible(videoVisible && fits);
			fitMessage.hidden = fits;
			if (!fits) closeHint(false);
			if (
				fitMessage.scrollHeight > available ||
				page.scrollHeight > page.clientHeight + 1 ||
				page.scrollWidth > page.clientWidth + 1
			) {
				closeHint(false);
				page.classList.add('needs-space');
				playback?.setVisible(false);
				emergency.hidden = false;
			}
			if (!panel.hidden && panel.getBoundingClientRect().height > page.clientHeight - 40)
				closeHint();
		});
	}

	function keyboard(event: KeyboardEvent) {
		const onMeaningArrow =
			event.target instanceof Element && !!event.target.closest('.meaning-navigation button');
		if ((event.key === 'Escape' || (event.key === 'Enter' && !onMeaningArrow)) && !panel.hidden) {
			event.preventDefault();
			closeHint();
			return;
		}
		// Space plays/pauses the song, even when a button has focus (like video sites do);
		// Enter still activates focused buttons.
		if (
			event.key === ' ' &&
			playback &&
			videoVisible &&
			page.isConnected &&
			!event.altKey &&
			!event.ctrlKey &&
			!event.metaKey &&
			!(
				event.target instanceof HTMLElement &&
				(event.target.isContentEditable || event.target.closest('input, textarea, select'))
			)
		) {
			event.preventDefault();
			if (!event.repeat) playback.togglePlay();
			return;
		}
		if (event.key === 'Tab' && panel.contains(document.activeElement)) {
			const controls = Array.from(panel.querySelectorAll<HTMLButtonElement>('button')).filter(
				(control) => !control.disabled && !control.closest('[hidden]'),
			);
			const atStart = document.activeElement === panel || document.activeElement === controls[0];
			const atEnd = document.activeElement === controls[controls.length - 1];
			if ((event.shiftKey && atStart) || (!event.shiftKey && atEnd) || !moveMeaning) {
				// Resume the reading order beside the word instead of tabbing into
				// browser chrome with the bubble still open.
				closeHint();
			}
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
		if (!panel.hidden) moveMeaning?.(event.key === 'ArrowRight' ? 1 : -1);
		else navigate(event.key === 'ArrowRight' ? 1 : -1);
	}
	function focusOutside(event: FocusEvent) {
		if (
			event.target instanceof Node &&
			!panel.contains(event.target) &&
			event.target !== activeWord
		)
			closeHint(false);
	}
	// Horizontal swipes mirror the sentence arrows: swipe left for the next
	// sentence, right for the previous one. Mostly-vertical drags are ignored.
	let swipeStart: { x: number; y: number } | undefined;
	page.addEventListener(
		'touchstart',
		(event) => {
			const touch = event.touches[0];
			swipeStart =
				event.touches.length === 1 &&
				!(event.target instanceof Element && event.target.closest('input, textarea, select')) &&
				!panel.contains(event.target as Node)
					? { x: touch.clientX, y: touch.clientY }
					: undefined;
		},
		{ passive: true },
	);
	page.addEventListener(
		'touchend',
		(event) => {
			if (!swipeStart) return;
			const touch = event.changedTouches[0];
			const dx = touch.clientX - swipeStart.x;
			const dy = touch.clientY - swipeStart.y;
			swipeStart = undefined;
			if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
			navigate(dx < 0 ? 1 : -1);
		},
		{ passive: true },
	);
	page.addEventListener('touchcancel', () => (swipeStart = undefined), { passive: true });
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
			playback?.dispose();
			closeHint(false);
			cancelAnimationFrame(frame);
			resize.disconnect();
			document.removeEventListener('keydown', keyboard);
			document.removeEventListener('focusin', focusOutside);
		},
	};
}
