// Explicit one-time build initialization, using hosted secrets without exporting them.
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const { Client } = require('pg');
async function main() {
	if (process.env.LEARNER_INITIALIZE !== 'true') return;
	const url =
		process.env.LEARNER_DATABASE_DATABASE_URL_UNPOOLED ?? process.env.LEARNER_DATABASE_URL;
	if (!url || url === '[SENSITIVE]') throw Error('Hosted database not configured');
	// The first hosted attempt failed on its first statement, before creating data.
	// Resolve only that known failed migration; never reset or drop the schema.
	const recovery = new Client({ connectionString: url });
	await recovery.connect();
	const exists = await recovery.query("SELECT to_regclass('learner._prisma_migrations') AS t");
	let failed = false;
	if (exists.rows[0].t) {
		const rows = await recovery.query(
			'SELECT migration_name FROM learner._prisma_migrations WHERE finished_at IS NULL AND rolled_back_at IS NULL',
		);
		failed = rows.rows.some((r) => r.migration_name === '20261205_admin_translation');
		if (rows.rows.some((r) => r.migration_name !== '20261205_admin_translation'))
			throw Error('Unrecognized migration failure');
	}
	await recovery.end();
	if (failed)
		execFileSync(
			process.execPath,
			[
				'node_modules/prisma/build/index.js',
				'migrate',
				'resolve',
				'--rolled-back',
				'20261205_admin_translation',
				'--config',
				'prisma.learner.config.mts',
			],
			{ stdio: 'inherit' },
		);
	execFileSync(
		process.execPath,
		[
			'node_modules/prisma/build/index.js',
			'migrate',
			'deploy',
			'--config',
			'prisma.learner.config.mts',
		],
		{ stdio: 'inherit' },
	);
	const seed = JSON.parse(fs.readFileSync('deployment/learner-seed.json', 'utf8'));
	const allowed = new Set([
		'Artist',
		'Song',
		'SongArtist',
		'DictionaryEntry',
		'Sense',
		'SenseTranslation',
		'WrittenForm',
		'SourceEvidence',
		'Region',
		'MorphologyRevision',
		'FormAnalysis',
		'EntryEnrichment',
		'SenseUsage',
		'EnglishComparison',
		'FormationAnalysis',
		'FormationSense',
		'SpellingVariant',
		'VariantSense',
		'EntryRelation',
		'DictionaryDecomposition',
		'DictionaryComponent',
		'_SenseEvidence',
		'_MorphologyEvidence',
		'_AnalysisVarieties',
		'_AnalysisEvidence',
		'_VariantEvidence',
		'_EnrichmentEvidence',
		'_UsageRegions',
		'_UsageEvidence',
		'_ComparisonEvidence',
		'_FormationEvidence',
		'_RelationEvidence',
	]);
	const db = new Client({ connectionString: url });
	await db.connect();
	try {
		await db.query('BEGIN');
		for (const { table, rows } of seed) {
			if (!allowed.has(table) || !Array.isArray(rows)) throw Error('Invalid learner seed');
			if (rows.length)
				await db.query(
					`INSERT INTO "learner"."${table}" SELECT * FROM json_populate_recordset(NULL::"learner"."${table}",$1::json) ON CONFLICT DO NOTHING`,
					[JSON.stringify(rows)],
				);
		}
		await db.query('COMMIT');
		console.log(
			'Learner schema initialized with approved catalogue and independent dictionary records.',
		);
	} catch (e) {
		await db.query('ROLLBACK');
		throw e;
	} finally {
		await db.end();
	}
}
main().catch(() => {
	console.error(
		'Learner initialization failed; inspect migration state without printing credentials.',
	);
	process.exitCode = 1;
});
