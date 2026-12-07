import { DictionaryMinimum, dictionaryMinimumSchema } from './minimum';
import { dictionaryWriteSchema } from './write';
export function toDictionaryMinimum(input: unknown): DictionaryMinimum | null {
	const entry = dictionaryWriteSchema.parse(input);
	entry.senses = entry.senses.filter((s) => s.state === 'ACCEPTED');
	if (entry.identity.state !== 'ACCEPTED' || !entry.senses.length) return null;
	return dictionaryMinimumSchema.parse({
		entryId: entry.identity.id,
		lemma: entry.identity.lemma,
		partOfSpeech: entry.identity.partOfSpeech,
		senses: [...entry.senses]
			.sort((a, b) => a.displayOrder - b.displayOrder)
			.map((s) => ({
				senseId: s.id,
				englishTranslations: s.englishTranslations,
			})),
	});
}
