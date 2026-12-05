import type { DictionaryEvidenceEntrySenses } from '../contracts/providers/kaikki/sense';
/** Preserve explicit source meanings without treating relation prose as translations.
 * Inflected verbs resolve to their lemma elsewhere; do not synthesize per-form translations. */
export function sourceMeanings(sense: DictionaryEvidenceEntrySenses, pos: string): string[] {
	if (sense.kind === 'LEXICAL_GLOSS') return sense.englishGlosses;
	if (sense.kind !== 'FORM_REFERENCE' || pos === 'VERB') return [];
	return sense.englishGlosses.flatMap((gloss) => {
		// The source explicitly separates the translation from the relation with punctuation.
		const tail = gloss.match(/(?:;|:\s|[“"])([^“”";]+)(?:[”"]\)?\.?$|$)/u)?.[1];
		if (tail && !/\b(?:form|degree|variant|of)\b/i.test(tail)) return [tail.trim()];
		// Diminutives carry lexical semantics; preserve the explanatory source gloss intact.
		if (/^diminutive of .+,\s*\S/u.test(gloss)) return [gloss];
		return [];
	});
}
