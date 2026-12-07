import { z } from 'zod';
// concept id | lang 1 | word 1 | lang 2 | word 2 | translit 1 | translit 2
// Concept ids are WordNet 3.0 synsets; the first letter is the part of speech (n, v, a, s, r).
// 60 Spanish–English rows have the concept id `null`: no part of speech.
export const cognetRowSchema = z
	.array(z.string())
	.length(7)
	.transform((cells, ctx) => {
		const [concept, lang1, word1, lang2, word2] = cells;
		const pair =
			lang1 === 'spa' && lang2 === 'eng'
				? { spanish: word1, english: word2 }
				: lang1 === 'eng' && lang2 === 'spa'
					? { spanish: word2, english: word1 }
					: null;
		if (!/^([nvasr]\d{8}|null)$/.test(concept) || !pair?.spanish || !pair.english) {
			ctx.addIssue({ code: 'custom', message: 'Invalid CogNet Spanish–English row' });
			return z.NEVER;
		}
		return {
			wordnetPos: concept === 'null' ? null : (concept[0] as 'n' | 'v' | 'a' | 's' | 'r'),
			...pair,
		};
	});
export type CognetRow = z.infer<typeof cognetRowSchema>;
