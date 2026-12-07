import '../../styles/tokens.css';
import './style.css';
import './review.css';
import { element, button, logo } from '../ui/dom';
import { meaningEditor } from './meanings';
import {
	tokenBrowserPageSchema,
	tokenBrowserDetailSchema,
} from '../../lib/contracts/token-run/token-browser';
const app = document.querySelector<HTMLDivElement>('#tokens-app')!;
const header = element('header', 'admin-header');
const home = logo();
home.href = '/';
header.append(home);
for (const [label, href] of [
	['Find a song', '/admin.html'],
	['Song reviews', '/review.html'],
	['Cognates', '/cognates.html'],
]) {
	const link = element('a', 'text-link', label);
	link.href = href;
	header.append(link);
}
const main = element('main', 'admin-main review-main');
const input = element('input');
input.type = 'search';
input.placeholder = 'Search tokens';
input.maxLength = 200;
input.setAttribute('aria-label', 'Search tokens');
const status = element('p', 'status');
status.setAttribute('role', 'status');
const list = element('section');
let cursor: string | null = null,
	revision = 0,
	controller: AbortController | undefined;
const more = button('Load more', 'subtle', () => void load(true));
more.hidden = true;
const retry = button('Retry', 'subtle', () => void load(false));
retry.hidden = true;
main.append(element('h1', '', 'All tokens'), input, status, retry, list, more);
app.append(header, main);
async function read(params: URLSearchParams, signal?: AbortSignal) {
	const response = await fetch('http://127.0.0.1:4325/tokens?' + params, {
		signal,
		credentials: 'omit',
		cache: 'no-store',
	});
	if (!response.ok)
		throw Error('Could not load tokens. Check that the processing service is running.');
	return response.json();
}
async function load(append: boolean) {
	const version = ++revision;
	controller?.abort();
	controller = new AbortController();
	status.textContent = 'Loading…';
	more.disabled = true;
	retry.hidden = true;
	if (!append) {
		list.replaceChildren();
		cursor = null;
		more.hidden = true;
	}
	try {
		const params = new URLSearchParams({ q: input.value.trim().toLocaleLowerCase('es') });
		if (append && cursor) params.set('cursor', cursor);
		const page = tokenBrowserPageSchema.parse(await read(params, controller.signal));
		if (version !== revision) return;
		for (const item of page.items) {
			const card = element('article');
			card.append(
				element('h2', '', item.form),
				element(
					'p',
					'muted',
					[item.recorded ? 'Recorded token' : null, item.dictionary ? 'Dictionary form' : null]
						.filter(Boolean)
						.join(' · '),
				),
				meaningEditor(item.form),
			);
			if (item.recorded) {
				const details = element('details');
				details.append(element('summary', '', 'Recorded analyses'));
				const body = element('section');
				details.append(body);
				let loaded = false;
				details.ontoggle = async () => {
					if (!details.open || loaded) return;
					loaded = true;
					body.textContent = 'Loading…';
					try {
						const data = tokenBrowserDetailSchema.parse(
							await read(new URLSearchParams({ form: item.form })),
						);
						body.replaceChildren();
						const components = new Set<string>();
						for (const word of data.recorded) {
							body.append(
								element('p', 'muted', `${word.state.toLowerCase()} · ${word.origin.toLowerCase()}`),
							);
							for (const reason of word.reasons) body.append(element('p', '', reason));
							for (const entry of word.entries)
								body.append(
									element(
										'p',
										'',
										`${entry.target.lemma} · ${entry.target.partOfSpeech.toLowerCase()}: ${entry.meanings.join('; ')}`,
									),
								);
							for (const parts of word.decompositions) {
								body.append(element('p', '', parts.map((p) => p.lemma).join(' + ')));
								for (const part of parts) {
									components.add(part.lemma);
									body.append(
										element('p', '', `${part.lemma}: ${part.englishMeanings.join('; ')}`),
									);
								}
							}
							for (const form of word.standardForms) if (form !== item.form) components.add(form);
						}
						for (const form of components) body.append(meaningEditor(form));
						if (data.truncated)
							body.append(element('p', '', 'Showing the first 50 distinct recorded analyses.'));
					} catch (e) {
						loaded = false;
						body.textContent = e instanceof Error ? e.message : 'Could not load.';
					}
				};
				card.append(details);
			}
			list.append(card);
		}
		cursor = page.nextCursor;
		more.hidden = cursor === null;
		status.textContent = list.children.length
			? `${list.children.length} tokens shown${cursor ? ' · more available' : ''}`
			: 'No matching tokens.';
	} catch (e) {
		if (version !== revision) return;
		status.textContent = e instanceof Error ? e.message : 'Could not load.';
		retry.hidden = false;
	} finally {
		if (version === revision) more.disabled = false;
	}
}
let debounce: ReturnType<typeof setTimeout> | undefined;
input.oninput = () => {
	more.hidden = true;
	list.replaceChildren();
	status.textContent = 'Loading…';
	clearTimeout(debounce);
	controller?.abort();
	revision++;
	debounce = setTimeout(() => void load(false), 250);
};
window.addEventListener('pagehide', () => {
	clearTimeout(debounce);
	controller?.abort();
});
void load(false);
