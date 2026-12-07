import { resolve } from 'node:path';
import { createDictionaryClient } from '../../lib/database/client';
import { assignWordLevels } from '../../lib/database/word-levels';
import { ElelexService } from '../../lib/linguistics/ElelexService';

export async function run(root: string) {
	const db = createDictionaryClient(root);
	try {
		return await assignWordLevels(
			db,
			new ElelexService(resolve(root, 'logs/vocabulary/ELELex.tsv')),
		);
	} finally {
		await db.$disconnect();
	}
}
