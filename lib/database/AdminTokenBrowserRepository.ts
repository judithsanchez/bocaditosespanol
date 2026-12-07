import type { PrismaClient } from '../generated/prisma/client';
import {
	tokenBrowserQuerySchema,
	tokenBrowserPageSchema,
	tokenBrowserDetailSchema,
} from '../contracts/token-run/token-browser';
export class AdminTokenBrowserRepository {
	constructor(private readonly db: PrismaClient) {}
	async list(value: unknown) {
		const q = tokenBrowserQuerySchema.parse(value);
		const query = q.q.normalize('NFC').toLocaleLowerCase('es');
		const rows = await this.db.$queryRaw<
			Array<{ form: string; recorded: boolean; dictionary: boolean }>
		>`
   WITH forms AS (
    SELECT word->>'form' AS form, true AS recorded, false AS dictionary
    FROM "AdminTokenRun", jsonb_array_elements(snapshot->'result'->'words') AS word
    UNION ALL SELECT "spellingKey", false, true FROM "WrittenForm"
    UNION ALL SELECT "lemmaKey", false, true FROM "DictionaryEntry"
    UNION ALL SELECT "formKey", false, true FROM "DictionaryDecomposition"
   )
   SELECT form, bool_or(recorded) AS recorded, bool_or(dictionary) AS dictionary
   FROM forms WHERE strpos(form, ${query}) > 0 AND (${q.cursor ?? null}::text IS NULL OR form > ${q.cursor ?? null})
   GROUP BY form ORDER BY form LIMIT 51`;
		return tokenBrowserPageSchema.parse({
			items: rows.slice(0, 50),
			nextCursor: rows.length > 50 ? rows[49].form : null,
		});
	}
	async detail(form: string) {
		const rows = await this.db.$queryRaw<Array<{ word: unknown }>>`
   SELECT DISTINCT word - 'occurrenceIds' || '{"occurrenceIds":[]}'::jsonb AS word
   FROM "AdminTokenRun", jsonb_array_elements(snapshot->'result'->'words') AS word
   WHERE word->>'form' = ${form} LIMIT 51`;
		return tokenBrowserDetailSchema.parse({
			form,
			recorded: rows.slice(0, 50).map((r) => r.word),
			truncated: rows.length > 50,
		});
	}
}
