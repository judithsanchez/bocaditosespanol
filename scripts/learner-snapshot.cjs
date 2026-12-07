// Read-only snapshot of approved local learner data: catalogue metadata, accepted independent
// lexical records and one published activity per song (lyrics, timing, word links, meanings and
// the owner-chosen translation; owner decision 2026-12-07). No admin history or credentials.
const path = require('node:path');
const os = require('node:os');
const { Client } = require('pg');
const { buildLearnerActivities } = require('./learner-activities.cjs');
const root = path.resolve(__dirname, '..');
async function readLearnerSnapshot() {
	const db = new Client({
		host: path.join(root, '.local/postgres/socket'),
		port: 54329,
		user: os.userInfo().username,
		database: 'bocaditos',
	});
	await db.connect();
	await db.query('BEGIN READ ONLY ISOLATION LEVEL REPEATABLE READ');
	const data = {};
	const ids = (t) => new Set((data[t] || []).map((r) => r.id));
	async function take(t, filter = () => true) {
		data[t] = (await db.query(`SELECT to_jsonb(t) AS row FROM "${t}" t`)).rows
			.map((r) => r.row)
			.filter(filter);
	}
	await take('Song', (r) => r.lrclibRecordId);
	await take('SongArtist', (r) => ids('Song').has(r.songId));
	data.Song = data.Song.filter((r) => data.SongArtist.some((a) => a.songId === r.id));
	// Only songs with a saved lyric revision can be published; others stay unlisted.
	data.LearnerSongActivity = await buildLearnerActivities(data.Song.map((r) => r.id));
	const published = new Set(data.LearnerSongActivity.map((r) => r.songId));
	data.Song = data.Song.filter((r) => published.has(r.id));
	data.SongArtist = data.SongArtist.filter((r) => published.has(r.songId));
	await take('Artist', (r) => data.SongArtist.some((a) => a.artistId === r.id));
	await take('DictionaryEntry', (r) => r.state === 'ACCEPTED');
	await take(
		'Sense',
		(r) => r.state === 'ACCEPTED' && !r.deletedAt && ids('DictionaryEntry').has(r.entryId),
	);
	await take('SenseTranslation', (r) => !r.deletedAt && ids('Sense').has(r.senseId));
	await take('WrittenForm');
	await take('SourceEvidence');
	await take('Region');
	for (const t of ['MorphologyRevision', 'FormAnalysis', 'EntryEnrichment'])
		await take(t, (r) => ids('DictionaryEntry').has(r.entryId));
	await take('SenseUsage', (r) => ids('Sense').has(r.senseId));
	await take(
		'FormationAnalysis',
		(r) => r.state === 'ACCEPTED' && ids('DictionaryEntry').has(r.entryId),
	);
	await take(
		'FormationSense',
		(r) => ids('FormationAnalysis').has(r.formationId) && ids('Sense').has(r.senseId),
	);
	await take(
		'SpellingVariant',
		(r) =>
			r.state === 'ACCEPTED' &&
			ids('DictionaryEntry').has(r.entryId) &&
			(!r.targetFormationId || ids('FormationAnalysis').has(r.targetFormationId)),
	);
	await take(
		'VariantSense',
		(r) => ids('SpellingVariant').has(r.variantId) && ids('Sense').has(r.senseId),
	);
	await take(
		'EntryRelation',
		(r) =>
			r.state === 'ACCEPTED' &&
			ids('DictionaryEntry').has(r.sourceEntryId) &&
			ids('DictionaryEntry').has(r.targetEntryId),
	);
	await take('DictionaryComponent');
	await take(
		'DictionaryDecomposition',
		(r) =>
			r.state === 'ACCEPTED' &&
			data.DictionaryComponent.filter((c) => c.decompositionId === r.id).every(
				(c) => !c.entryId || ids('DictionaryEntry').has(c.entryId),
			),
	);
	data.DictionaryComponent = data.DictionaryComponent.filter((r) =>
		ids('DictionaryDecomposition').has(r.decompositionId),
	);
	const joins = {
		_SenseEvidence: ['Sense', 'SourceEvidence'],
		_MorphologyEvidence: ['MorphologyRevision', 'SourceEvidence'],
		_AnalysisVarieties: ['FormAnalysis', 'Region'],
		_AnalysisEvidence: ['FormAnalysis', 'SourceEvidence'],
		_VariantEvidence: ['SourceEvidence', 'SpellingVariant'],
		_EnrichmentEvidence: ['EntryEnrichment', 'SourceEvidence'],
		_UsageRegions: ['Region', 'SenseUsage'],
		_UsageEvidence: ['SenseUsage', 'SourceEvidence'],
		_FormationEvidence: ['FormationAnalysis', 'SourceEvidence'],
		_RelationEvidence: ['EntryRelation', 'SourceEvidence'],
	};
	for (const [t, [a, b]] of Object.entries(joins))
		await take(t, (r) => ids(a).has(r.A) && ids(b).has(r.B));
	await db.query('COMMIT');
	await db.end();
	// Explicit dependency order. No admin, recovery or occurrence tables; song text only inside
	// LearnerSongActivity.
	const order = [
		'Artist',
		'Song',
		'SongArtist',
		'LearnerSongActivity',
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
		'FormationAnalysis',
		'FormationSense',
		'SpellingVariant',
		'VariantSense',
		'EntryRelation',
		'DictionaryDecomposition',
		'DictionaryComponent',
		...Object.keys(joins),
	];
	return { order, data };
}
module.exports = { readLearnerSnapshot };
