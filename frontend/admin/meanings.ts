import { createAdminReadClient } from '../../lib/api/client/read-client';
import { element, button } from '../ui/dom';
import {
	meaningReviewSchema,
	type MeaningDecision,
} from '../../lib/contracts/token-run/meaning-review';
const dictionaryApi = createAdminReadClient();
const origin = 'http://127.0.0.1:4325/dictionary/meanings';
export function meaningEditor(form: string) {
	const panel = element('details');
	panel.append(element('summary', '', `Manage dictionary meanings · ${form}`));
	const body = element('section');
	panel.append(body);
	let busy = false;
	async function load() {
		body.replaceChildren(element('p', '', 'Loading…'));
		try {
			const response = await fetch(origin + '?form=' + encodeURIComponent(form), {
				credentials: 'omit',
				cache: 'no-store',
			});
			if (!response.ok)
				throw Error('Could not load dictionary meanings. Close and reopen to retry.');
			const entries = meaningReviewSchema.parse(await response.json());
			const groups = await dictionaryApi.read('decompositions', {}, { form });
			body.replaceChildren();
			for (const group of groups)
				body.append(
					element(
						'p',
						'',
						`${group.form} = ${group.components.map((c) => c.lemma).join(' + ')}${group.state === 'CANDIDATE' ? ' · candidate' : ''}`,
					),
				);
			if (!entries.length)
				body.append(
					element(
						'p',
						'',
						'No direct dictionary entry. Components of a recorded contraction can be managed separately.',
					),
				);
			const message = element('p');
			message.setAttribute('role', 'status');
			body.append(
				element(
					'p',
					'muted',
					'Changes apply wherever this dictionary entry is used. Higher items appear first. Deleted items can be restored here.',
				),
				message,
			);
			const actions = (
				container: HTMLElement,
				ids: Omit<MeaningDecision, 'action'>,
				deleted: boolean,
				index: number,
				length: number,
				candidate = false,
			) => {
				const controls = element('div', 'meaning-actions');
				container.append(controls);
				for (const [action, label] of [
					...(candidate ? ([['ACCEPT', 'Accept definition']] as const) : []),
					['UP', 'Move up'],
					['DOWN', 'Move down'],
					[
						deleted ? 'RESTORE' : 'DELETE',
						deleted
							? ids.translationId
								? 'Restore translation'
								: 'Restore definition'
							: ids.translationId
								? 'Delete translation'
								: 'Delete definition',
					],
				] as const) {
					const control = button(label, 'subtle', async () => {
						if (busy) return;
						busy = true;
						message.textContent = 'Saving…';
						body.querySelectorAll('button').forEach((b) => (b.disabled = true));
						try {
							const result = await fetch(origin, {
								method: 'POST',
								credentials: 'omit',
								headers: { 'Content-Type': 'application/json', 'X-Token-Run': '1' },
								body: JSON.stringify({ ...ids, action }),
							});
							if (!result.ok)
								throw Error(
									result.status === 409
										? 'Processing is busy. Retry after it finishes.'
										: 'Change was not saved. Reopen to retry.',
								);
							await load();
						} catch (e) {
							message.textContent = e instanceof Error ? e.message : 'Could not save.';
						} finally {
							busy = false;
						}
					});
					control.disabled =
						(action === 'UP' && index === 0) || (action === 'DOWN' && index === length - 1);
					controls.append(control);
				}
			};
			for (const entry of entries) {
				const section = element('section');
				section.append(element('h3', '', `${entry.lemma} · ${entry.partOfSpeech.toLowerCase()}`));
				entry.senses.forEach((sense, i) => {
					const card = element('article', 'meaning-card');
					card.append(
						element(
							'p',
							'muted',
							`${i + 1} · ${sense.meaningKind.toLowerCase().replaceAll('_', ' ')} · ${sense.state.toLowerCase()}${sense.deleted ? ' · deleted' : ''}`,
						),
					);
					actions(
						card,
						{ entryId: entry.id, senseId: sense.id },
						sense.deleted,
						i,
						entry.senses.length,
						sense.state === 'CANDIDATE' && !sense.deleted,
					);
					sense.translations.forEach((translation, j) => {
						const row = element('section', 'meaning-translation');
						row.append(
							element('p', '', translation.text + (translation.deleted ? ' · deleted' : '')),
						);
						actions(
							row,
							{ entryId: entry.id, senseId: sense.id, translationId: translation.id },
							translation.deleted,
							j,
							sense.translations.length,
						);
						card.append(row);
					});
					section.append(card);
				});
				body.append(section);
			}
		} catch (e) {
			body.replaceChildren(element('p', '', e instanceof Error ? e.message : 'Could not load.'));
		}
	}
	panel.ontoggle = () => {
		if (panel.open && !busy) void load();
	};
	return panel;
}
