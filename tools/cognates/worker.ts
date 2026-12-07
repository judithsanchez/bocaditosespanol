import { resolve } from 'node:path';
import { writeFileSync } from 'node:fs';
import { createDictionaryClient } from '../../lib/database/client';
import { assignCognates } from '../../lib/database/cognates';
import { ElelexService } from '../../lib/linguistics/ElelexService';
import { EnglishVocabularyService } from '../../lib/linguistics/EnglishVocabularyService';
import { CognetService } from '../../lib/linguistics/CognetService';

// --all rechecks every word (overwrites); --preview writes nothing.
export async function run(root: string, args: string[]) {
	const unknown = args.filter((a) => a !== '--all' && a !== '--preview');
	if (unknown.length) throw new Error(`Unknown arguments: ${unknown.join(' ')}`);
	const db = createDictionaryClient(root);
	try {
		const vocabulary = resolve(root, 'logs/vocabulary');
		const summary = await assignCognates(
			db,
			{
				efllex: new EnglishVocabularyService(
					new ElelexService(resolve(vocabulary, 'ELELex.tsv')),
					resolve(vocabulary, 'EFLLex.tsv'),
				),
				cognet: new CognetService(resolve(vocabulary, 'CogNet-spa-eng.tsv')),
			},
			{ all: args.includes('--all'), preview: args.includes('--preview') },
		);
		if (!summary) return null;
		// Per-word evidence for checking; local and ignored by Git.
		const report = resolve(root, 'logs/cognates/last-run.json');
		writeFileSync(report, JSON.stringify(summary.results, null, 1));
		const { results: _, ...rest } = summary;
		return { ...rest, report };
	} finally {
		await db.$disconnect();
	}
}
