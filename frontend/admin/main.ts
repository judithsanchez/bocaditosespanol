import { youtubeVideoIdFromUrl } from '../../lib/contracts/providers/youtube/video-id';
import '../../styles/tokens.css';
import './style.css';
import { createAdminReadClient, ApiRequestError } from '../../lib/api/client/read-client';
import type { LrclibSearchResponse } from '../../lib/contracts/api/lrclib-search';
import type { TokenRunStatus } from '../../lib/contracts/token-run/status';
import { button, element, logo } from '../ui/dom';
import { startProcessing } from './runner-client';
import { watchRunner } from './status';
type Track = LrclibSearchResponse['items'][number];
const api = createAdminReadClient(),
	app = document.querySelector<HTMLDivElement>('#admin-app')!;
let selected: Track | null = null,
	runner: TokenRunStatus | null = null,
	submitting = false,
	selectionKey: string | null = null;
let searchId = 0,
	searchController: AbortController | undefined,
	debounce: ReturnType<typeof setTimeout> | undefined,
	cooldown = 0;
let cooldownTimer: ReturnType<typeof setTimeout> | undefined;
const header = element('header', 'admin-header'),
	home = logo();
home.href = '/';
const back = element('a', 'text-link', 'Songs');
back.href = '/';
const reviewsLink = element('a', 'text-link', 'Song reviews');
reviewsLink.href = '/review.html';
header.append(home, reviewsLink, back);
const tokensLink = element('a', 'text-link', 'All tokens');
tokensLink.href = '/tokens.html';
const cognatesLink = element('a', 'text-link', 'Cognates');
cognatesLink.href = '/cognates.html';
header.append(tokensLink, cognatesLink);
const main = element('main', 'admin-main');
const heading = element('h1', '', 'Find a song');
const form = element('form', 'search-form'),
	label = element('label', '', 'Search LRCLIB');
label.htmlFor = 'lrclib-query';
const input = element('input');
input.id = 'lrclib-query';
input.type = 'search';
input.placeholder = 'Song, artist or album';
input.autocomplete = 'off';
input.spellcheck = false;
input.maxLength = 120;
input.setAttribute('aria-describedby', 'search-status');
const searchButton = button('Search', 'primary');
searchButton.type = 'submit';
const searchRow = element('div', 'search-row');
searchRow.append(input, searchButton);
form.append(label, searchRow);
const searchStatus = element('p', 'search-status', '');
searchStatus.id = 'search-status';
searchStatus.setAttribute('role', 'status');
const retrySearch = button('Retry search', 'text-link', () => void search());
retrySearch.hidden = true;
const grid = element('div', 'admin-grid'),
	results = element('ol', 'results');
results.setAttribute('aria-label', 'LRCLIB recordings');
const aside = element('aside', 'selection');
aside.setAttribute('aria-label', 'Selected recording');
const selectedContent = element('div');
const processButton = button('Process song', 'primary', () => void processSelected());
processButton.disabled = true;
processButton.hidden = true;
const youtubeField = element('div', 'youtube-field');
const youtubeLabel = element('label', '', 'YouTube link (optional)');
youtubeLabel.htmlFor = 'youtube-link';
const youtubeInput = element('input');
youtubeInput.id = 'youtube-link';
youtubeInput.type = 'url';
youtubeInput.placeholder = 'https://www.youtube.com/watch?v=…';
youtubeInput.maxLength = 2048;
const youtubeHint = element('p', 'muted');
youtubeHint.id = 'youtube-hint';
youtubeHint.setAttribute('role', 'status');
youtubeInput.setAttribute('aria-describedby', 'youtube-hint');
let videoId: string | undefined;
let invalidVideo = false;
youtubeInput.addEventListener('input', () => {
	selectionKey = crypto.randomUUID();
	try {
		videoId = youtubeVideoIdFromUrl(youtubeInput.value);
		invalidVideo = false;
		youtubeHint.textContent = videoId ? `Video ID: ${videoId}` : '';
	} catch {
		videoId = undefined;
		invalidVideo = true;
		youtubeHint.textContent = 'Enter a valid YouTube video link.';
	}
	youtubeInput.setAttribute('aria-invalid', String(invalidVideo));
	updateButton();
});
youtubeField.append(youtubeLabel, youtubeInput, youtubeHint);
youtubeField.hidden = true;
const processNote = element(
	'p',
	'muted',
	'Word analysis · local AI when needed. Translations are separate.',
);
processNote.hidden = true;
const actionMessage = element('p', 'action-message');
actionMessage.setAttribute('role', 'status');
const statusBox = element('section', 'runner-status');
statusBox.setAttribute('aria-label', 'Processing status');
const statusText = element('p');
statusText.setAttribute('role', 'status');
const counts = element('p', 'muted');
const inspect = element('a', 'text-link', 'View processing results');
inspect.href = '/review.html';
inspect.target = '_blank';
inspect.rel = 'noopener noreferrer';
inspect.hidden = true;
const reconnect = button('Check processing status', 'text-link', () => void watcher.refresh());
statusBox.append(statusText, counts, inspect, reconnect);
aside.append(selectedContent, youtubeField, processButton, processNote, actionMessage, statusBox);
grid.append(results, aside);
main.append(heading, form, searchStatus, retrySearch, grid);
app.append(header, main);
const duration = (seconds: number) => {
	const total = Math.round(seconds);
	return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
};
function selectable(t: Track) {
	return !t.instrumental && (t.hasPlainLyrics || t.hasSyncedLyrics);
}
function updateButton() {
	processButton.disabled =
		!selected || invalidVideo || !selectable(selected) || !runner || runner.running || submitting;
	processButton.textContent = submitting ? 'Starting…' : 'Process song';
}
function choose(track: Track) {
	selected = track;
	youtubeField.hidden = false;
	youtubeInput.value = '';
	videoId = undefined;
	invalidVideo = false;
	youtubeHint.textContent = '';
	youtubeInput.removeAttribute('aria-invalid');
	selectionKey = crypto.randomUUID();
	actionMessage.textContent = '';
	for (const b of results.querySelectorAll<HTMLButtonElement>('button'))
		b.setAttribute('aria-pressed', String(b.dataset.id === String(track.id)));
	selectedContent.replaceChildren(element('h2', '', track.trackName));
	const meta = element('dl');
	for (const [name, value] of [
		['Artist', track.artistName],
		['Album', track.albumName || '—'],
		['Duration', duration(track.duration)],
		['LRCLIB ID', String(track.id)],
	])
		meta.append(element('dt', '', name), element('dd', '', value));
	selectedContent.append(meta);
	processButton.hidden = false;
	processNote.hidden = !selectable(track);
	if (!selectable(track)) actionMessage.textContent = 'This recording has no usable lyrics.';
	updateButton();
}
function clearSelection() {
	selected = null;
	youtubeField.hidden = true;
	selectionKey = null;
	selectedContent.replaceChildren();
	processButton.hidden = true;
	processNote.hidden = true;
	actionMessage.textContent = '';
	updateButton();
}
function renderResults(items: Track[]) {
	results.replaceChildren();
	for (const track of items) {
		const item = element('li'),
			pick = button('', 'recording', () => choose(track));
		pick.dataset.id = String(track.id);
		pick.setAttribute('aria-pressed', 'false');
		const line = element('span', 'recording-title');
		line.append(
			element('span', '', track.trackName),
			element('span', 'duration', duration(track.duration)),
		);
		const details = element('span', 'recording-credit', track.artistName);
		const album = element('span', 'muted', track.albumName || 'Album unavailable');
		const badges = element('span', 'badges');
		for (const text of [
			track.instrumental ? 'Instrumental' : track.hasPlainLyrics ? 'Plain lyrics' : null,
			track.hasSyncedLyrics ? 'Timed lyrics' : null,
			!track.instrumental && !track.hasPlainLyrics && !track.hasSyncedLyrics
				? 'No usable lyrics'
				: null,
		])
			if (text) badges.append(element('span', 'badge', text));
		if (track.savedSongId) {
			const saved = element('span', 'badge', 'Saved');
			saved.title = 'Song metadata already exists in the local database.';
			badges.append(saved);
		}
		pick.append(line, details, album, badges);
		item.append(pick);
		results.append(item);
	}
}
async function search(isRetry = false) {
	clearTimeout(debounce);
	const q = input.value.trim();
	if (q.length < 3) {
		searchStatus.textContent = q ? 'Enter at least 3 characters.' : '';
		return;
	}
	if (Date.now() < cooldown) return;
	const revision = ++searchId;
	searchController?.abort();
	const controller = new AbortController();
	searchController = controller;
	clearSelection();
	retrySearch.hidden = true;
	results.replaceChildren();
	searchStatus.textContent = 'Searching…';
	results.setAttribute('aria-busy', 'true');
	try {
		const result = await api.read('lrclibSearch', {}, { q }, { signal: controller.signal });
		if (revision !== searchId) return;
		renderResults(result.items);
		searchStatus.textContent =
			result.items.length === 20
				? '20 recordings · refine your search for more specific results.'
				: result.items.length
					? `${result.items.length} recording${result.items.length === 1 ? '' : 's'}`
					: 'No recordings found. Try a different title or artist.';
	} catch (error) {
		if (revision !== searchId || controller.signal.aborted) return;
		if (error instanceof ApiRequestError) {
			searchStatus.textContent = error.detail.message;
			if (error.retryAfterSeconds) {
				cooldown = Date.now() + error.retryAfterSeconds * 1000;
				searchButton.disabled = true;
				retrySearch.disabled = true;
				clearTimeout(cooldownTimer);
				cooldownTimer = setTimeout(() => {
					searchButton.disabled = false;
					retrySearch.disabled = false;
					if (revision !== searchId) return;
					searchStatus.textContent = error.detail.message;
					if (!isRetry && !document.hidden) void search(true);
				}, error.retryAfterSeconds * 1000);
				searchStatus.textContent += !isRetry
					? ` Retrying once in ${error.retryAfterSeconds}s…`
					: ` Try again after ${error.retryAfterSeconds}s.`;
			}
		} else
			searchStatus.textContent = 'Search service is unavailable. Start the admin API and retry.';
		retrySearch.hidden = false;
	} finally {
		if (revision === searchId) results.removeAttribute('aria-busy');
	}
}
input.addEventListener('input', () => {
	++searchId;
	searchController?.abort();
	clearTimeout(debounce);
	clearSelection();
	results.replaceChildren();
	results.removeAttribute('aria-busy');
	retrySearch.hidden = true;
	const length = input.value.trim().length;
	searchStatus.textContent = length && length < 3 ? 'Enter at least 3 characters.' : '';
	if (length >= 3) debounce = setTimeout(() => void search(), 450);
});
form.addEventListener('submit', (event) => {
	event.preventDefault();
	void search();
});
function renderStatus(state: TokenRunStatus | null) {
	runner = state;
	if (state && !state.running && !submitting) actionMessage.textContent = '';
	updateButton();
	counts.textContent = '';
	inspect.hidden = true;
	reconnect.hidden = !!state?.running;
	if (!state) {
		statusText.textContent =
			'Processing service is unavailable. Start the token runner, then check again.';
		return;
	}
	if (state.running) {
		statusText.textContent = `${state.recordId ? `LRCLIB #${state.recordId} · ` : ''}${({ loading: 'Loading song', database: 'Checking saved dictionary', sources: 'Analyzing words', identity: 'Resolving unfamiliar forms', recovered: 'Enriching recovered words', lexical: 'Filling missing meanings', final: 'Finishing analysis', restoring: 'Restoring previous run' } as Record<string, string>)[state.stage] ?? 'Processing'}`;
	} else if (state.stage === 'failed') {
		statusText.textContent = `${state.recordId ? `LRCLIB #${state.recordId} · ` : ''}Processing failed. Open the runner for details.`;
		inspect.hidden = false;
	} else if (state.counts) {
		statusText.textContent = `${state.recordId ? `LRCLIB #${state.recordId} · ` : 'Previous run · '}${state.resultState === 'READY' ? 'Analysis complete' : 'Needs review'}`;
		counts.textContent = `${state.counts.ready} ready · ${state.counts.review} to review · ${state.counts.retry} to retry`;
		inspect.hidden = false;
	} else statusText.textContent = 'Ready to process.';
}
const watcher = watchRunner(renderStatus);
async function processSelected() {
	const track = selected;
	if (!track || processButton.disabled || !selectionKey) return;
	submitting = true;
	updateButton();
	actionMessage.textContent = '';
	const key = selectionKey;
	try {
		await startProcessing(track.id, key, videoId);
		actionMessage.textContent = `Processing requested for ${track.trackName}.`;
		await watcher.refresh();
	} catch (error) {
		actionMessage.textContent =
			error instanceof Error ? error.message : 'Could not confirm whether processing started.';
		await watcher.refresh();
	} finally {
		submitting = false;
		updateButton();
	}
}
window.addEventListener('pagehide', () => {
	clearTimeout(debounce);
	clearTimeout(cooldownTimer);
	searchController?.abort();
	watcher.stop();
});

window.addEventListener('pageshow', (event) => {
	if (event.persisted) window.location.reload();
});
