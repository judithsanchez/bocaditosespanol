import { isLearner } from '../data/song-source';
import type { AdminSong } from '../../lib/contracts/api/song';
import { LEVEL_BANDS } from '../../lib/contracts/song/level-band';
import { bandLabel, readLevel, saveLevel } from '../data/learner-level';
import { button, element, logo } from './dom';

export function catalogue(songs: Pick<AdminSong, 'id' | 'title' | 'artists' | 'level'>[]) {
	const page = element('div', 'catalogue');
	const header = element('header', 'catalogue-header');
	const themes = element('div', 'themes');
	themes.setAttribute('role', 'group');
	themes.setAttribute('aria-label', 'Color theme');
	for (const [theme, label] of [
		['light', 'Light'],
		['dark', 'Dark'],
	] as const) {
		const control = button(label, '', () => {
			document.documentElement.dataset.theme = theme;
			document
				.querySelector('meta[name="theme-color"]')
				?.setAttribute('content', theme === 'dark' ? '#272220' : '#f1e8da');
			for (const child of themes.querySelectorAll('button'))
				child.setAttribute('aria-pressed', String(child === control));
		});
		control.setAttribute('aria-pressed', String(document.documentElement.dataset.theme === theme));
		themes.append(control);
	}
	const admin = element('a', 'text-link', 'Admin');
	admin.href = '/admin.html';
	header.append(logo());
	if (!isLearner) header.append(admin);
	header.append(themes);
	const main = element('main');
	const intro = element('div', 'catalogue-intro');
	intro.append(element('h1', '', 'A little Spanish,\none song at a time.'));
	// Owner request 2026-12-06: level buttons filter songs; tapping the active one shows all.
	const levels = element('div', 'levels');
	levels.setAttribute('role', 'group');
	levels.setAttribute('aria-label', 'Filter songs by level');
	for (const band of LEVEL_BANDS) {
		const control = button(bandLabel[band], '', () => {
			saveLevel(readLevel() === band ? null : band);
			showSongs();
		});
		control.dataset.band = band;
		levels.append(control);
	}
	const list = element('ul', 'song-list');
	list.setAttribute('aria-label', 'Available songs');
	const none = element('p', 'empty-state', 'No songs at this level yet.');
	function showSongs() {
		const level = readLevel();
		for (const control of levels.querySelectorAll('button'))
			control.setAttribute('aria-pressed', String(control.dataset.band === level));
		let shown = 0;
		for (const item of list.children) {
			const match = !level || (item as HTMLElement).dataset.level === level;
			(item as HTMLElement).hidden = !match;
			if (match) shown++;
		}
		none.hidden = !songs.length || shown > 0;
	}
	for (const song of songs) {
		const item = element('li');
		if (song.level) item.dataset.level = song.level;
		const link = element('a', 'song-link');
		link.href = `#/songs/${song.id}`;
		const text = element('div', 'song-text');
		const title = element('h2', '', song.title);
		title.lang = 'es';
		const details = [
			song.artists.map((a) => a.name).join(', '),
			song.level && bandLabel[song.level],
		];
		text.append(title, element('p', 'song-meta', details.filter(Boolean).join(' · ')));
		const go = element('span', 'read-song', '→');
		go.setAttribute('aria-hidden', 'true');
		link.append(text, go);
		item.append(link);
		list.append(item);
	}
	main.append(
		intro,
		levels,
		none,
		songs.length
			? list
			: element(
					'p',
					'empty-state',
					isLearner ? 'No songs are available yet.' : 'No songs are saved in the local database.',
				),
	);
	page.append(header, main);
	showSongs();
	return page;
}
