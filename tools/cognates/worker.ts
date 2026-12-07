import { resolve } from 'node:path';
import { z } from 'zod';
import { createDictionaryClient } from '../../lib/database/client';
import { assignCognates, setCognate } from '../../lib/database/cognates';
import { partOfSpeechSchema } from '../../lib/contracts/grammar/part-of-speech';
import { ElelexService } from '../../lib/linguistics/ElelexService';
import { EnglishVocabularyService } from '../../lib/linguistics/EnglishVocabularyService';

// lemma:POS=VALUE, e.g. advertir:VERB=FALSE_FRIEND
const decisionSchema = z
	.string()
	.regex(/^[^:=]+:[A-Z]+=[A-Z_]+$/, 'Use lemma:POS=COGNATE|FALSE_FRIEND|NONE')
	.transform((s) => {
		const [word, cognate] = s.split('=');
		const [lemma, partOfSpeech] = word.split(':');
		return { lemma, partOfSpeech, cognate };
	})
	.pipe(
		z.object({
			lemma: z.string().min(1),
			partOfSpeech: partOfSpeechSchema,
			cognate: z.enum(['COGNATE', 'FALSE_FRIEND', 'NONE']),
		}),
	);

export async function run(root: string, args: string[]) {
	const decisions = args.map((a) => decisionSchema.parse(a));
	const db = createDictionaryClient(root);
	try {
		const set = [];
		for (const d of decisions)
			set.push({ ...d, updated: await setCognate(db, d.lemma, d.partOfSpeech, d.cognate) });
		const vocabulary = resolve(root, 'logs/vocabulary');
		const filled = await assignCognates(
			db,
			new EnglishVocabularyService(
				new ElelexService(resolve(vocabulary, 'ELELex.tsv')),
				resolve(vocabulary, 'EFLLex.tsv'),
			),
		);
		// Owner decisions above are written even when EFLLex is missing; report them either way.
		if (!filled) return set.length ? { set, filled: 'EFLLEX_UNAVAILABLE' } : null;
		return { ...(set.length ? { set } : {}), ...filled };
	} finally {
		await db.$disconnect();
	}
}
