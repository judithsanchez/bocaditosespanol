# Local persistent dictionary

Canonical schema: [Prisma](../../prisma/schema.prisma). The old design path is a symlink, not a second schema. Generated client/models: `lib/generated/prisma/client.ts` and `lib/generated/prisma/models/` (ignored; run `npm run db:generate`). Runtime import payloads: [strict Zod batch](../contracts/persistence/batch.ts), using existing dictionary/grammar contracts with inferred types.

Setup on macOS: install PostgreSQL 17, use Node 20.19.0, then `npm run db:start`, `npm run db:generate`, `npm run db:migrate`. Override `BOCADITOS_PG_BIN` only for the PostgreSQL executable directory. The runner uses the project's `.local/postgres/socket`, port 54329, database `bocaditos`, and the current OS user with peer authentication. No TCP listener, password, production URL or existing shared cluster is used. `npm run db:stop` stops only this cluster. Data/logs are ignored under `.local/postgres/`; never delete that directory as a reset without owner confirmation.

The dictionary writer validates the full supported projection before an atomic, serialized transaction. Stable IDs, unique constraints and insert-if-absent behavior make repeated imports additive/idempotent. Existing acceptance decisions are preserved. Source glosses retain their own meaning kind and sense grouping; they are not falsely labeled approved translation equivalents. Mapped grammar uses the shared grammar schema, with partial coverage. Diagnostics, native payloads, occurrences and lyrics are not stored in lexical tables.

Programmatic identity/meaning evidence is accepted for lexical reuse. AI-only senses and unconfirmed spelling hypotheses are candidates, excluded from learner dictionary lookup. `RecoveryProposal` keeps the spelling, standard form, proposed lemma/POS and a context digest; it stores no sentence. The existing `SpellingVariant` supports accepted reusable aliases to specific analyses; the shared [word resolver](word-links.ts) additionally follows explicitly ACCEPTED lexical colloquial-spelling proposals to an accepted entry matching the saved standard form, lemma and part of speech. Admin reads can expose candidate associations separately; typo/name proposals are excluded. Confirmation never happens during reads. The owner confirmed the saved vola’o → volado adjective association on 2026-12-05; only that proposal state was updated. No general approval UI is introduced.

`processTokensWithDictionary` looks up accepted canonical entries, analyses and accepted variants before external work. Words meeting the lexical minimum bypass ordinary tools and AI. Unknown/incomplete forms retain their original sentence context and go through the existing coordinator; projected results are written automatically. A database outage fails the run visibly instead of silently repeating paid work. Optional frequency/usage is not a prerequisite for reuse. Reuse indicates minimum readiness, not exhaustive meanings or a contextual interpretation.

Recovery: keep the private cluster directory intact; restart `db:start`, deploy committed additive migrations, regenerate the client and restart the runner. Backups can be created with PostgreSQL `pg_dump` into ignored private storage; no automatic backup schedule is configured. No production deployment or public API is included.

Read-only UI access is provided by the [database read API](../api/README.md). It uses separate Prisma connections configured for PostgreSQL read-only transactions and bounded statement time. Admin full-song source/translation history is isolated from learner-safe dictionary/catalogue projections. This local API is not a production deployment.

LRCLIB imports use [LrclibSongRepository](LrclibSongRepository.ts) to save `trackName` as the title and `artistName` as its display credit before AI, in both token and translation runners. The provider supplies no artist identity ID: credits are scoped to the source record, not globally merged by name or heuristically split. Re-imports refresh source-owned metadata idempotently. Conflicting pre-existing credits cause a transaction rollback rather than silently replacing them. Verified 2026-12-05: the saved record now has its provider title and artist; translation history was unchanged.

## Owner corrections (2026-12-05)

`AdminTokenCorrection` stores explicit foreign-language exclusions or contextual completions, keyed by SHA-256 of the exact source text and source offsets. No lyrics are stored in this table. The shared token persistence pipeline applies these before providers/AI. A completion uses an already accepted target form; it never creates a reusable spelling alias. A changed source does not inherit these decisions. If a form occurs several times, the current form-level bypass requires every occurrence to have the same confirmed completion; otherwise it remains in normal analysis. General per-occurrence review UI is not implemented.

Owner-confirmed DtMF corrections: sunset/movie are foreign-language spans; f- completes to fotos (lemma foto) only in that source. The separate le-apostrophe → le association is ACCEPTED in RecoveryProposal and reusable; competing AI proposals are retained as REJECTED. The prior private run snapshot is retained before applying corrections. No new AI was run.

## Meaning curation (2026-12-06)

`AdminMeaningRepository` reads live entries and handles definition/translation move-up, move-down, reversible delete and restore. `Sense.deletedAt` and `SenseTranslation.deletedAt` retain stable IDs and evidence so additive imports cannot recreate deleted records. Existing displayOrder values are swapped atomically with an unused temporary order under the same advisory lock as imports. No acceptance state is changed. Order is within an entry for senses and within a sense for translations.

Normal sense reads, candidate review and dictionary-first reuse exclude removed senses/translations and senses with no active translations. Historical token snapshots retain their recorded results, explicitly labeled in admin review. Apply `npm run db:generate` and `npm run db:migrate`, then restart the runner and APIs. Rollback: Restore through the editor; stop the services to disable writes. Keep the additive columns and private cluster intact when reverting code; no destructive down migration is required. No automatic retention expiry or purge is configured.

## Reusable component groups (2026-12-06)

`DictionaryDecomposition` stores an independent normalized form and decision state; ordered `DictionaryComponent` rows retain lemma/POS and a nullable foreign key to the exact dictionary entry. Neither table depends on songs, lyric revisions or processing runs. There are no copied meanings: reads use current accepted, nondeleted senses/translations. Stable IDs derived from the form plus ordered lemma/POS make imports idempotent; the shared import lock serializes writes and existing decisions are never overwritten.

After generating the client and deploying migration `20261206_dictionary_components`, run:

```sh
node scripts/backfill-dictionary-components.cjs
```

This local-only command pages through validated saved token snapshots. A SOURCE observation with exactly its original form as standard form and uniquely resolved accepted component identities is reusable; recovered standard forms, ambiguous POS or unresolved targets stay CANDIDATE. It preserves normalized lexical relationships, not lyrics, occurrence IDs or historical English glosses. Verified migration: three runs, 21 observations, 18 unique groups (13 accepted, five candidates); rerun produced the same totals. Candidate review/promotion controls are not implemented.

Future ordinary morphology results from the original written form are saved after lexical import by `processTokensWithDictionary`; contextual recovery is not automatically promoted. The lexical import and group write are separate idempotent transactions: a group-write failure fails the run visibly and can be retried without duplicating lexical rows. Existing groups retain owner decisions. Read-only lookup does not backfill or promote anything.

The shared resolver returns direct entry IDs separately from ordered groups. Accepted groups contribute component entry links to dictionary lookup and admin activity. Dictionary-first reuse returns decompositions, not false standalone word identities, and requires active meanings for every component. Independent dictionary reads work without a saved song/run. Reverting frontend/API code requires no data deletion; stop local services to disable access, retain the additive tables and restart a compatible version. No purge or retention schedule is introduced.
