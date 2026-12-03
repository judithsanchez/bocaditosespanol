# Storage and data lifecycle

Source inspected and product intent confirmed on 2026-12-01. No data reads through the services, writes, migration, or external database checks were executed for this note.

## Current implementation

The [database configuration](../../lib/config/DatabaseConfig.ts) names three JSON files: `text-entries.json`, `sentences.json`, and `tokens.json`. Its local data directory is a hardcoded path from an older development environment, not a path resolved relative to this checkout.

The [read service](../../lib/services/ReadDatabaseService.ts) reads local files when `NEXT_PUBLIC_READ_LOCAL_FILES` is `true`; otherwise it fetches the configured GitHub Pages data. The [write service](../../lib/services/WriteDatabaseService.ts) writes local JSON files and uses the read service to obtain existing records. Consequently, configuration can cause processing to read a remote copy while writing a local copy. This is source behavior, not verification of either dataset or endpoint.

## Retention and reuse boundary

The persistent product asset is the independent word dictionary, not a lyric or sentence collection. Catalogue metadata, selected vocabulary links and grammar aggregates also persist; they are not a stored prepared lesson. Sentence translations and learning insights are transient and regenerated when session results are unavailable. Reuse completed dictionary enrichment. The [lyric retention decision](decisions/lyric-retention.md) permits only explicitly owner-selected source excerpts in browser storage; a cached source excerpt alone cannot restore a translated activity. No durable sentence-translation cache is allowed. These are intended boundaries, not verification of the current JSON writer.

## Confirmed direction

- JSON storage is temporary. The later [database workshop](database-design.md) superseded the non-relational proposal with a PostgreSQL/Prisma draft; no migration or runtime integration is established here.
- The existing dataset is for testing only. There is no requirement to preserve or migrate these records or their IDs to the future database; data may be regenerated for that transition.
- This decision does not request deletion now. Keep the current test data available for present work.

Do not design a legacy-data migration solely to preserve this test dataset. Reconfirm retention requirements if new data later gains value beyond testing. See [data relationships](data-model.md) for the current logical model, which is separate from the storage technology.
