import { LearnerRequestError, learnerSource } from './data/learner-source';
import '../styles/tokens.css';
import './style.css';
import { ApiRequestError } from '../lib/api/client/read-client';
import { songSource, isLearner } from './data/song-source';
import { catalogue } from './ui/catalogue';
import { activity } from './ui/activity';
import { translationLoader } from './ui/translation-loader';
import { button, element, focusHeading, logo } from './ui/dom';

const app = document.querySelector<HTMLDivElement>('#app')!;
let revision = 0;
let controller: AbortController | undefined;
let dispose: (() => void) | undefined;
let lastSongId: string | undefined;

function message(title: string, detail: string, retry = false) {
	document.title = `${title} · Bocaditos de Español`;
	const page = element('main', 'status-page');
	const heading = element('h1', '', title);
	page.append(logo(), heading, element('p', '', detail));
	if (retry) page.append(button('Try again', 'text-link', () => void route()));
	const back = element('a', 'text-link', 'Return to songs');
	back.href = '#/songs';
	page.append(back);
	app.replaceChildren(page);
	focusHeading(heading);
}

async function route() {
	const request = ++revision;
	controller?.abort();
	controller = new AbortController();
	const { signal } = controller;
	dispose?.();
	dispose = undefined;
	const loading = element('p', 'loading', 'Loading songs…');
	loading.setAttribute('role', 'status');
	app.replaceChildren(loading);
	try {
		const path = location.hash.slice(1) || '/songs';
		// A song saved in this browser opens without the catalogue request.
		const saved = isLearner
			? learnerSource.cachedSong(/^\/songs\/([^/]+)$/.exec(path)?.[1] ?? '')
			: undefined;
		const songs = saved ? [saved] : await songSource.listSongs(signal);
		if (request !== revision) return;
		if (path === '/songs' || path === '/') {
			document.title = 'Songs · Bocaditos de Español';
			const page = catalogue(songs);
			app.replaceChildren(page);
			const previous = Array.from(page.querySelectorAll('a')).find(
				(link) => link.hash === `#/songs/${lastSongId}`,
			);
			if (previous) previous.focus({ preventScroll: true });
			else focusHeading(page.querySelector('h1')!);
			return;
		}
		const match = /^\/songs\/([^/]+)$/.exec(path);
		const song = songs.find((candidate) => candidate.id === match?.[1]);
		if (!song) {
			message('Song not found', 'Choose another song from the collection.');
			return;
		}
		// The bouncing loader appears only while a new translation is created; cached songs open directly.
		let waiting: ReturnType<typeof translationLoader> | undefined;
		const response = await songSource
			.getActivity(song.id, signal, () => {
				if (request !== revision) return;
				waiting = translationLoader();
				app.replaceChildren(waiting.element);
			})
			.finally(() => waiting?.dispose());
		if (request !== revision) return;
		if (!response.sentences.length) {
			message('No sentences yet', 'This song has no saved sentences.');
			return;
		}
		lastSongId = song.id;
		document.title = `${song.title} · Bocaditos de Español`;
		const screen = activity(song, response);
		dispose = screen.dispose;
		app.replaceChildren(screen.page);
		focusHeading(screen.page.querySelector('h1')!);
	} catch (error) {
		if (request !== revision) return;
		message(
			'We couldn’t open the songs',
			error instanceof LearnerRequestError
				? error.message
				: isLearner
					? 'Please try again later.'
					: error instanceof ApiRequestError && error.detail.code === 'NOT_READY'
						? 'This song has no saved lyrics yet.'
						: 'Check that the local database and admin API are running, then try again.',
			true,
		);
	}
}

window.addEventListener('hashchange', () => void route());
void route();
