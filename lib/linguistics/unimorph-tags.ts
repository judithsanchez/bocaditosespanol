/** The pinned Spanish file appends case + PRO + object features after verb features.
 * Preserve order: a Set of the entire bundle would mix subject and object agreement.
 */
export function splitUnimorphPronouns(tags: string[]): { base: string[]; pronouns: string[][] } {
	const starts = tags.flatMap((tag, index) =>
		tag === 'PRO'
			? [index > 0 && ['ACC', 'DAT'].includes(tags[index - 1]) ? index - 1 : index]
			: [],
	);
	return {
		base: tags.slice(0, starts[0] ?? tags.length),
		pronouns: starts.map((start, index) => tags.slice(start, starts[index + 1] ?? tags.length)),
	};
}
