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
	intro.append(
		element('p', 'eyebrow', 'Listen to the language'),
		element('h1', '', 'A little Spanish,\none song at a time.'),
		element('p', 'intro-copy', 'Choose a song. Explore its words, one sentence at a time.'),
	);
	const levels = element('div', 'levels');
	levels.setAttribute('role', 'group');
	levels.setAttribute('aria-label', 'Your Spanish level');
	for (const band of LEVEL_BANDS) {
		const control = button(bandLabel[band], '', () => {
			saveLevel(band);
			for (const child of levels.querySelectorAll('button'))
				child.setAttribute('aria-pressed', String(child === control));
		});
		control.setAttribute('aria-pressed', String(readLevel() === band));
		levels.append(control);
	}
	const list = element('ul', 'song-list');
	list.setAttribute('aria-label', 'Available songs');
	for (const song of songs) {
		const item = element('li');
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
		link.append(text, element('span', 'read-song', 'Read song'));
		item.append(link);
		list.append(item);
	}
	main.append(
		intro,
		levels,
		songs.length
			? list
			: element(
					'p',
					'empty-state',
					isLearner ? 'No songs are available yet.' : 'No songs are saved in the local database.',
				),
	);
	page.append(header, main);
	return page;
}
