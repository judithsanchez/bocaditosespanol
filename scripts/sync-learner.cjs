// Makes the hosted learner catalogue/dictionary tables match approved local data:
// adds new rows, updates changed rows and removes rows no longer approved locally.
// Budget, charge, admin and migration tables are never read or changed. Published song
// activities are rebuilt from local admin data on every run (see learner-snapshot.cjs).
// Dry run by default; pass --apply to write in one transaction.
// Also publishes a hash of the snapshot as LearnerDataVersion, so browsers can tell when a
// cached song is stale without extra requests.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { Client } = require('pg');
const { readLearnerSnapshot } = require('./learner-snapshot.cjs');
const envFile = path.resolve(__dirname, '..', '.env.learner');
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);
const apply = process.argv.includes('--apply');
const q = (name) => `"learner"."${name}"`;
// Key-order-independent JSON: hosted jsonb reorders object keys, local objects keep theirs.
const stable = (v) =>
	Array.isArray(v)
		? `[${v.map(stable).join(',')}]`
		: v && typeof v === 'object'
			? `{${Object.keys(v)
					.sort()
					.map((k) => `${JSON.stringify(k)}:${stable(v[k])}`)
					.join(',')}}`
			: JSON.stringify(v);
async function main() {
	const url = process.env.LEARNER_SYNC_DATABASE_URL;
	if (!url) throw Error('Set LEARNER_SYNC_DATABASE_URL in .env.learner (unpooled Neon URL).');
	const { order, data } = await readLearnerSnapshot();
	// Row order from the snapshot is not guaranteed; sort so equal data gives an equal hash.
	const hash = createHash('sha256');
	for (const table of order)
		for (const row of data[table].map((r) => JSON.stringify(r)).sort()) hash.update(table + row);
	const version = hash.digest('hex').slice(0, 16);
	const db = new Client({ connectionString: url });
	await db.connect();
	try {
		await db.query('BEGIN ISOLATION LEVEL SERIALIZABLE');
		const plans = [];
		for (const table of order) {
			const cols = (
				await db.query(
					`SELECT column_name AS c FROM information_schema.columns
					 WHERE table_schema = 'learner' AND table_name = $1 ORDER BY ordinal_position`,
					[table],
				)
			).rows.map((r) => r.c);
			if (!cols.length) throw Error(`Hosted table ${table} is missing; apply learner migrations.`);
			const local = data[table];
			const localCols = new Set(local.flatMap((r) => Object.keys(r)));
			const drift = [...localCols].filter((c) => !cols.includes(c));
			if (drift.length)
				throw Error(`Hosted ${table} lacks ${drift.join(', ')}; apply learner migrations first.`);
			// Primary key, else the first unique index, else every column.
			const keyed = (
				await db.query(
					`SELECT array_agg(a.attname::text ORDER BY k.n) AS cols
					 FROM pg_index i CROSS JOIN LATERAL unnest(i.indkey) WITH ORDINALITY k(attnum, n)
					 JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = k.attnum
					 WHERE i.indrelid = $1::regclass AND (i.indisprimary OR i.indisunique)
					 GROUP BY i.indexrelid, i.indisprimary ORDER BY i.indisprimary DESC LIMIT 1`,
					[q(table)],
				)
			).rows[0];
			const key = keyed ? keyed.cols : cols;
			const id = (r) => JSON.stringify(key.map((c) => r[c]));
			const body = (r) => stable(cols.map((c) => r[c] ?? null));
			const hosted = new Map(
				(await db.query(`SELECT to_jsonb(t) AS row FROM ${q(table)} t`)).rows.map((r) => [
					id(r.row),
					r.row,
				]),
			);
			const localIds = new Set(local.map(id));
			const inserts = local.filter((r) => !hosted.has(id(r)));
			const updates = local.filter((r) => hosted.has(id(r)) && body(hosted.get(id(r))) !== body(r));
			const deletes = [...hosted.values()].filter((r) => !localIds.has(id(r)));
			plans.push({ table, cols, key, inserts, updates, deletes });
		}
		if (!(await db.query(`SELECT to_regclass('learner."LearnerDataVersion"') AS t`)).rows[0].t)
			throw Error('Hosted table LearnerDataVersion is missing; apply learner migrations.');
		const hosted = await db.query(`SELECT version FROM ${q('LearnerDataVersion')} WHERE id = 1`);
		const versionChanged = hosted.rows[0]?.version !== version;
		const changed = plans.filter((p) => p.inserts.length + p.updates.length + p.deletes.length);
		for (const p of changed)
			console.log(
				`${p.table.padEnd(26)} +${p.inserts.length} added  ~${p.updates.length} updated  -${p.deletes.length} removed`,
			);
		if (versionChanged) console.log(`Data version               -> ${version}`);
		if (!changed.length && !versionChanged)
			console.log('Hosted learner data already matches local.');
		if (!apply || (!changed.length && !versionChanged)) {
			await db.query('ROLLBACK');
			if (changed.length || versionChanged)
				console.log('\nDry run only. Re-run with --apply to write these changes.');
			return;
		}
		// Children first for removals, parents first for additions/updates.
		for (const p of [...changed].reverse())
			if (p.deletes.length)
				await db.query(
					`DELETE FROM ${q(p.table)} WHERE (${p.key.map((c) => `"${c}"`).join(', ')}) IN
					 (SELECT ${p.key.map((c) => `"${c}"`).join(', ')} FROM json_populate_recordset(NULL::${q(p.table)}, $1::json))`,
					[JSON.stringify(p.deletes)],
				);
		for (const p of changed) {
			const rows = [...p.inserts, ...p.updates];
			if (!rows.length) continue;
			const rest = p.cols.filter((c) => !p.key.includes(c));
			const onConflict = rest.length
				? `DO UPDATE SET ${rest.map((c) => `"${c}" = EXCLUDED."${c}"`).join(', ')}`
				: 'DO NOTHING';
			await db.query(
				`INSERT INTO ${q(p.table)} SELECT * FROM json_populate_recordset(NULL::${q(p.table)}, $1::json)
				 ON CONFLICT (${p.key.map((c) => `"${c}"`).join(', ')}) ${onConflict}`,
				[JSON.stringify(rows)],
			);
		}
		await db.query(
			`INSERT INTO ${q('LearnerDataVersion')} (id, version) VALUES (1, $1)
			 ON CONFLICT (id) DO UPDATE SET version = EXCLUDED.version`,
			[version],
		);
		await db.query('COMMIT');
		console.log('\nHosted learner data now matches local.');
	} catch (e) {
		await db.query('ROLLBACK').catch(() => {});
		throw e;
	} finally {
		await db.end();
	}
}
main().catch((e) => {
	// Messages above never include connection strings or row content.
	const safe = e instanceof Error && /^(Set |Hosted )/.test(e.message);
	console.error(safe ? e.message : 'Learner sync failed; nothing was written.');
	if (!safe && process.env.LEARNER_SYNC_DEBUG) console.error(e);
	process.exitCode = 1;
});
