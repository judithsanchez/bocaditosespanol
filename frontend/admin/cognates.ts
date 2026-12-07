import '../../styles/tokens.css';
import './style.css';
import './review.css';
import { element, button, logo } from '../ui/dom';
import {
	cognateReviewSchema,
	type CognateReview,
	type CognateValue,
} from '../../lib/contracts/token-run/cognate-review';
const origin = 'http://127.0.0.1:4325/dictionary/cognates';
type Item = CognateReview['items'][number];

const app = document.querySelector<HTMLDivElement>('#cognates-app')!;
const header = element('header', 'admin-header');
const home = logo();
home.href = '/';
header.append(home);
for (const [label, href] of [
	['Find a song', '/admin.html'],
	['Song reviews', '/review.html'],
	['All tokens', '/tokens.html'],
]) {
	const link = element('a', 'text-link', label);
	link.href = href;
	header.append(link);
}
const main = element('main', 'admin-main review-main');
const status = element('p', 'status');
status.setAttribute('role', 'status');
const nav = element('nav');
const list = element('section');
const retry = button('Retry', 'subtle', () => void load());
retry.hidden = true;
main.append(element('h1', '', 'Cognates'), status, retry, nav, list);
app.append(header, main);

const tabs: Array<[Item['kind'], string]> = [
	['FALSE_FRIEND', 'Possible false friends'],
	['MAYBE', 'Maybe cognates'],
];
const choices: Array<[CognateValue, string]> = [
	['COGNATE', 'Cognate'],
	['FALSE_FRIEND', 'False friend'],
	['NONE', 'Neither'],
];
let items: Item[] = [];
let tab: Item['kind'] = 'FALSE_FRIEND';

function render() {
	nav.replaceChildren(
		...tabs.map(([kind, label]) => {
			const count = items.filter((i) => i.kind === kind).length;
			const b = button(`${label} (${count})`, kind === tab ? 'active' : '', () => {
				tab = kind;
				render();
			});
			b.setAttribute('aria-pressed', String(kind === tab));
			return b;
		}),
	);
	list.replaceChildren(
		...items
			.filter((i) => i.kind === tab)
			.map((item) => {
				const card = element('article');
				const head = element('header');
				head.append(
					element('h2', '', item.lemma),
					element('span', 'pill', item.partOfSpeech.toLowerCase()),
				);
				const message = element('p', 'muted');
				message.setAttribute('role', 'status');
				const row = element('div', 'choices');
				for (const [value, label] of choices)
					row.append(
						button(label, value === 'NONE' ? '' : 'primary', () => void decide(item, value, card)),
					);
				card.append(
					head,
					element('p', '', `Looks like: ${item.english}`),
					element('p', 'muted', `Translations: ${item.translations.join('; ')}`),
					row,
					message,
				);
				return card;
			}),
	);
	if (!items.length) status.textContent = 'Nothing left to review.';
}

async function decide(item: Item, cognate: CognateValue, card: HTMLElement) {
	const message = card.querySelector<HTMLElement>('[role=status]')!;
	card.querySelectorAll('button').forEach((b) => (b.disabled = true));
	message.textContent = 'Saving…';
	try {
		const response = await fetch(origin, {
			method: 'POST',
			credentials: 'omit',
			headers: { 'Content-Type': 'application/json', 'X-Token-Run': '1' },
			body: JSON.stringify({ entryId: item.entryId, cognate }),
		});
		if (!response.ok) throw Error('Not saved. Try again.');
		items = items.filter((i) => i !== item);
		status.textContent = `${items.length} words to review`;
		render();
	} catch (e) {
		message.textContent = e instanceof Error ? e.message : 'Not saved. Try again.';
		card.querySelectorAll('button').forEach((b) => (b.disabled = false));
	}
}

async function load() {
	status.textContent = 'Loading…';
	retry.hidden = true;
	try {
		const response = await fetch(origin, { credentials: 'omit', cache: 'no-store' });
		if (!response.ok)
			throw Error('Could not load cognates. Check that the processing service is running.');
		items = cognateReviewSchema.parse(await response.json()).items;
		status.textContent = `${items.length} words to review`;
		render();
	} catch (e) {
		status.textContent = e instanceof Error ? e.message : 'Could not load.';
		retry.hidden = false;
	}
}
void load();
