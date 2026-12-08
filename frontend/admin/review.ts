import { meaningEditor } from './meanings';
import '../../styles/tokens.css';
import './style.css';
import './review.css';
import { element, button, logo } from '../ui/dom';
import {
	songReviewSchema,
	reviewListSchema,
	songLevelDecisionSchema,
	timingOffsetDecisionSchema,
	type SongReview,
} from '../../lib/contracts/token-run/review';
import { LEVEL_BANDS } from '../../lib/contracts/song/level-band';
import { bandLabel } from '../data/learner-level';
import { getRunnerStatus } from './runner-client';
const origin = 'http://127.0.0.1:4325';
const app = document.querySelector<HTMLDivElement>('#review-app')!;
let current: SongReview | null = null,
	filter = 'all',
	filterChosen = false,
	query = '',
	busy = false;
const header = element('header', 'admin-header');
const home = logo();
home.href = '/';
const back = element('a', 'text-link', 'Find a song');
back.href = '/admin.html';
header.append(home, back);
const tokensLink = element('a', 'text-link', 'All tokens');
tokensLink.href = '/tokens.html';
header.append(tokensLink);
const main = element('main', 'admin-main review-main');
const heading = element('h1', '', 'Song reviews');
const status = element('p', 'status');
status.setAttribute('role', 'status');
const content = element('section');
main.append(heading, status, content);
app.append(header, main);
const songId = new URLSearchParams(location.search).get('song');
type ReviewWord = NonNullable<SongReview['result']>['words'][number];
// Any word the processor could not take straight from the dictionary source.
const clarified = (w: ReviewWord) => w.state !== 'READY' || w.origin !== 'SOURCE';
function outcome(w: ReviewWord) {
	if (w.state === 'REVIEW') return 'needs review';
	if (w.state === 'RETRY') return 'retry';
	if (w.state === 'NAME') return 'name';
	if (w.state === 'NON_LEXICAL') return 'not a word';
	return w.origin === 'AI' ? 'clarified by AI' : 'partly clarified by AI';
}
let refreshTimer: ReturnType<typeof setTimeout> | undefined;
async function read(path: string) {
	const r = await fetch(origin + path, { cache: 'no-store', credentials: 'omit' });
	if (!r.ok) throw Error('Review service is unavailable.');
	return r.json();
}
function reviewLink(id: string) {
	return '/review.html?song=' + encodeURIComponent(id);
}
async function load() {
	clearTimeout(refreshTimer);
	status.textContent = 'Loading…';
	try {
		if (songId) {
			current = songReviewSchema.parse(await read('/reviews/' + songId));
			render();
		} else {
			const rows = reviewListSchema.parse(await read('/reviews'));
			heading.textContent = 'Song reviews';
			content.replaceChildren();
			status.textContent = `${rows.length} songs`;
			for (const row of rows) {
				const card = element('article');
				const a = element('a', 'song-link', row.title);
				a.href = reviewLink(row.songId);
				card.append(
					a,
					element(
						'p',
						'',
						row.status === 'NO_SAVED_REVIEW'
							? 'No saved analysis yet'
							: `${row.review} to review · ${row.retry} to retry · ${row.status === 'READY' ? 'Ready' : 'Needs attention'}`,
					),
				);
				content.append(card);
			}
		}
		const run = await getRunnerStatus();
		if (run.running && !document.hidden) refreshTimer = setTimeout(() => void load(), 5000);
		if (run.running && (!current || run.recordId === current.recordId))
			status.textContent = `Processing · ${run.stage}. Saved results below update when you refresh.`;
		else if (run.stage === 'failed' && current && run.recordId === current.recordId)
			status.textContent = 'Latest processing attempt failed. Showing the previous saved review.';
	} catch (e) {
		status.textContent = e instanceof Error ? e.message : 'Could not load reviews.';
	}
}
const refresh = button('Refresh', 'subtle', () => void load());
main.insertBefore(refresh, content);
// Owner-assigned song level, shown to learners in the catalogue.
function levelControl(data: SongReview) {
	const label = element('label', '', 'Song level');
	const select = element('select');
	for (const [value, text] of [['', 'Not set'], ...LEVEL_BANDS.map((b) => [b, bandLabel[b]])])
		select.append(new Option(text, value, false, (data.level ?? '') === value));
	const message = element('span', 'muted');
	select.onchange = async () => {
		select.disabled = true;
		message.textContent = 'Saving…';
		try {
			const r = await fetch(origin + '/songs/' + data.songId + '/level', {
				method: 'POST',
				credentials: 'omit',
				headers: { 'Content-Type': 'application/json', 'X-Token-Run': '1' },
				body: JSON.stringify({ level: select.value || null }),
			});
			if (!r.ok) throw Error();
			data.level = songLevelDecisionSchema.parse(await r.json()).level;
			message.textContent = 'Saved';
		} catch {
			select.value = data.level ?? '';
			message.textContent = 'Level was not saved. Is the processing runner running?';
		} finally {
			select.disabled = false;
		}
	};
	label.append(select, message);
	return label;
}
// Seconds added to every lyric cue when published; positive shows lyrics later.
function timingControl(data: SongReview) {
	const label = element('label', '', 'Lyric delay (seconds)');
	const input = element('input');
	input.type = 'number';
	input.step = '0.1';
	input.min = '-60';
	input.max = '60';
	input.value = String(data.timingOffsetSeconds);
	const message = element('span', 'muted');
	input.onchange = async () => {
		const offsetSeconds = Math.round(Number(input.value) * 10) / 10;
		if (!input.value || !Number.isFinite(offsetSeconds) || Math.abs(offsetSeconds) > 60) {
			input.value = String(data.timingOffsetSeconds);
			message.textContent = 'Use a number from -60 to 60.';
			return;
		}
		input.disabled = true;
		message.textContent = 'Saving…';
		try {
			const r = await fetch(origin + '/songs/' + data.songId + '/timing', {
				method: 'POST',
				credentials: 'omit',
				headers: { 'Content-Type': 'application/json', 'X-Token-Run': '1' },
				body: JSON.stringify({ offsetSeconds }),
			});
			if (!r.ok) throw Error();
			data.timingOffsetSeconds = timingOffsetDecisionSchema.parse(await r.json()).offsetSeconds;
			input.value = String(data.timingOffsetSeconds);
			message.textContent = 'Saved';
		} catch {
			input.value = String(data.timingOffsetSeconds);
			message.textContent = 'Delay was not saved. Is the processing runner running?';
		} finally {
			input.disabled = false;
		}
	};
	label.append(input, message);
	return label;
}
// Learners get a translation only when it is complete or the owner accepted it here.
function translationControl(data: SongReview) {
	const row = element('p');
	const t = data.translation;
	if (!t) {
		row.textContent = 'Translation: none saved';
		return row;
	}
	if (t.status !== 'NEEDS_REVIEW') {
		row.textContent = t.status === 'COMPLETE' ? 'Translation: complete' : 'Translation: failed';
		return row;
	}
	const flagged = `${t.flaggedSentences} flagged sentence${t.flaggedSentences === 1 ? '' : 's'}`;
	if (t.accepted) {
		row.textContent = `Translation: accepted for learners (${flagged})`;
		return row;
	}
	row.textContent = `Translation needs review (${flagged}) `;
	const message = element('span', 'muted');
	const accept = button('Accept for learners', 'subtle', async () => {
		accept.disabled = true;
		message.textContent = 'Saving…';
		try {
			const r = await fetch(origin + '/songs/' + data.songId + '/translation', {
				method: 'POST',
				credentials: 'omit',
				headers: { 'Content-Type': 'application/json', 'X-Token-Run': '1' },
				body: JSON.stringify({ runId: t.runId }),
			});
			if (!r.ok) throw Error();
			data.translation = songReviewSchema.shape.translation.parse(await r.json());
			row.replaceWith(translationControl(data));
		} catch {
			accept.disabled = false;
			message.textContent = 'Not saved. Is the processing runner running?';
		}
	});
	row.append(accept, message);
	return row;
}
function render() {
	if (!current) return;
	const data = current;
	heading.textContent = data.title;
	content.replaceChildren();
	const nav = element('a', '', 'All song reviews');
	nav.href = '/review.html';
	content.append(nav);
	content.append(levelControl(data), timingControl(data), translationControl(data));
	if (!data.result) {
		status.textContent = 'No saved analysis yet.';
		content.append(
			element(
				'p',
				'',
				'This song has no recorded token run. Process it from the admin search to create its review.',
			),
		);
		return;
	}
	const c = data.result.counts;
	// Open on the words that need a decision, until another view is chosen.
	if (!filterChosen) filter = c.review + c.retry ? 'attention' : 'all';
	const clarifiedCount = data.result.words.filter(clarified).length;
	status.textContent = `${c.ready} ready · ${c.names} names · ${c.review} to review · ${c.retry} to retry · ${data.result.excludedOccurrences} excluded`;
	const controls = element('nav');
	for (const [value, label] of [
		['attention', `Needs attention (${c.review + c.retry})`],
		['clarified', `Clarified (${clarifiedCount})`],
		['all', 'All words'],
		['decisions', 'Saved decisions'],
	]) {
		const b = button(label, filter === value ? 'active' : '', () => {
			filter = value;
			filterChosen = true;
			render();
		});
		b.setAttribute('aria-pressed', String(filter === value));
		controls.append(b);
	}
	const search = element('input');
	search.type = 'search';
	search.placeholder = 'Search words';
	search.setAttribute('aria-label', 'Search words');
	search.value = query;
	const list = element('section');
	const draw = () => {
		list.replaceChildren();
		if (filter === 'decisions') {
			const unique = [...new Map(data.decisions.map((d) => [JSON.stringify(d), d])).values()];
			for (const d of unique.filter((d) => d.form.includes(query))) {
				const card = element('article');
				card.append(
					element('h2', '', d.form),
					element(
						'p',
						'',
						d.action === 'FOREIGN_LANGUAGE'
							? 'English / other language · excluded from Spanish enrichment'
							: d.action === 'PROPER_NAME'
								? `Name${d.targetForm ? ` (${d.targetForm})` : ''} in this song`
								: `Linked to ${d.targetForm} in this song`,
					),
				);
				list.append(card);
			}
			if (!list.children.length) list.append(element('p', '', 'No saved decisions match.'));
			return;
		}
		const words = data.result!.words.filter(
			(w) =>
				(filter === 'all' ||
					(filter === 'clarified' ? clarified(w) : ['REVIEW', 'RETRY'].includes(w.state))) &&
				w.form.includes(query),
		);
		if (!words.length) list.append(element('p', '', 'No recorded tokens match this filter.'));
		for (const word of words) {
			const card = element('article'),
				head = element('header');
			head.append(
				element('h2', '', word.form),
				element('span', 'pill', filter === 'clarified' ? outcome(word) : word.state.toLowerCase()),
				element(
					'span',
					'pill',
					`${word.occurrenceIds.length} ${word.occurrenceIds.length === 1 ? 'occurrence' : 'occurrences'}`,
				),
			);
			card.append(head);
			card.append(
				element(
					'p',
					'muted',
					`Recorded token · ${word.origin.toLowerCase()} · ${word.standardForms.join(' / ')}`,
				),
			);
			card.append(meaningEditor(word.form));
			for (const form of new Set(word.decompositions.flatMap((parts) => parts.map((p) => p.lemma))))
				card.append(meaningEditor(form));
			for (const reason of word.reasons) card.append(element('p', 'muted', reason));
			card.append(element('h3', '', 'Recorded processing result'));
			for (const entry of word.entries) {
				const section = element('section');
				section.append(
					element('h3', '', `${entry.target.lemma} · ${entry.target.partOfSpeech.toLowerCase()}`),
				);
				for (const meaning of entry.meanings) section.append(element('p', '', meaning));
				card.append(section);
			}
			for (const parts of word.decompositions)
				for (const part of parts)
					card.append(element('p', '', `${part.lemma}: ${part.englishMeanings.join(' / ')}`));
			const occurrences = element('details');
			occurrences.open = filter === 'attention' || filter === 'clarified';
			occurrences.append(element('summary', '', `In this song (${word.occurrenceIds.length})`));
			for (const o of data.occurrences.filter((o) => word.occurrenceIds.includes(o.occurrenceId))) {
				const p = element('p', 'context');
				p.append(
					document.createTextNode(o.text.slice(0, o.start - o.sentenceStart)),
					element('mark', '', o.surface),
					document.createTextNode(o.text.slice(o.end - o.sentenceStart)),
				);
				occurrences.append(p);
			}
			card.append(occurrences);
			const form = element('form', 'decision');
			const label = element('label', '', 'Your decision');
			const select = element('select');
			select.setAttribute('aria-label', `Decision for ${word.form}`);
			for (const [value, text] of [
				['', 'Choose an action'],
				['FOREIGN_LANGUAGE', 'English / another language'],
				['CONTEXTUAL_COMPLETION', 'Link to a Spanish word'],
				['PROPER_NAME', 'Name (person, place…)'],
			]) {
				const option = element('option', '', text);
				option.value = value;
				select.append(option);
			}
			const target = element('input');
			target.placeholder = 'Existing Spanish form, e.g. fotos';
			target.setAttribute('aria-label', `Spanish form for ${word.form}`);
			target.hidden = true;
			const hint = element('p', 'muted');
			const message = element('p');
			message.setAttribute('role', 'status');
			const save = button('Save decision', 'primary');
			save.type = 'submit';
			save.disabled = true;
			select.onchange = () => {
				target.hidden = !['CONTEXTUAL_COMPLETION', 'PROPER_NAME'].includes(select.value);
				target.placeholder =
					select.value === 'PROPER_NAME'
						? 'Correct spelling (optional), e.g. barranquilla'
						: 'Existing Spanish form, e.g. fotos';
				save.disabled = !select.value;
				hint.textContent =
					select.value === 'FOREIGN_LANGUAGE'
						? 'Keep it in the lyrics; skip Spanish enrichment for these occurrences.'
						: select.value === 'PROPER_NAME'
							? 'Treat it as a name in this song; no dictionary meaning is needed.'
							: select.value
								? 'Use saved dictionary information for this word in this song.'
								: '';
			};
			form.onsubmit = async (event) => {
				event.preventDefault();
				if (busy || !data.runId) return;
				busy = true;
				save.disabled = true;
				message.textContent = 'Saving…';
				try {
					const r = await fetch(origin + '/reviews/' + data.songId, {
						method: 'POST',
						credentials: 'omit',
						headers: { 'Content-Type': 'application/json', 'X-Token-Run': '1' },
						body: JSON.stringify({
							runId: data.runId,
							form: word.form,
							action: select.value,
							targetForm:
								select.value === 'CONTEXTUAL_COMPLETION' ||
								(select.value === 'PROPER_NAME' && target.value.trim())
									? target.value.trim().toLocaleLowerCase('es')
									: null,
						}),
					});
					const body = await r.json();
					if (!r.ok)
						throw Error(
							body.error === 'TARGET_NOT_READY'
								? 'That Spanish form has no accepted dictionary meaning yet.'
								: body.error === 'BUSY'
									? 'Wait for processing to finish before saving.'
									: body.error === 'STALE_RUN'
										? 'A newer run is available. Refresh before reviewing.'
										: 'Decision was not saved. Please retry.',
						);
					current = songReviewSchema.parse(body);
					render();
					status.textContent += ' · Decision saved';
				} catch (e) {
					message.textContent = e instanceof Error ? e.message : 'Could not save';
					save.disabled = false;
				} finally {
					busy = false;
				}
			};
			label.append(select);
			form.append(label, target, hint, save, message);
			card.append(form);
			list.append(card);
		}
	};
	search.oninput = () => {
		query = search.value.toLocaleLowerCase('es');
		draw();
	};
	content.append(controls, search, list);
	draw();
}
void load();

window.addEventListener('pagehide', () => clearTimeout(refreshTimer));
document.addEventListener('visibilitychange', () => {
	if (document.hidden) clearTimeout(refreshTimer);
	else if (!busy) void load();
});
