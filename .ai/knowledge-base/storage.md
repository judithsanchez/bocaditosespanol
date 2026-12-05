# Storage and data lifecycle

Implementation reviewed 2026-12-04 during [obsolete-project cleanup](../tasks/remove-obsolete-project.md). Product retention rules remain in the linked decisions.

## Current implementation

The old JSON read/write services, hardcoded database path and three historical test snapshots have been removed. They were disconnected from the replacement pipeline. No production database, migration or external data store was changed.

The current pipeline and inspector keep source text, source ranges, occurrences, annotations, translations and prepared activities in memory only. The inspector sends no-store responses and provides no source export, browser persistence or database writer. Clear memory or process disposal removes the application caches. Browser/OS-managed state and third-party request retention are outside these application guarantees.

The public pinned UniMorph dataset, compiled inspector code and content-free Claude usage ledger live under ignored `logs/`. They are not lyric storage. Kaikki/morphology result caches remain in process memory.

## Product retention boundary

The persistent product asset is an independent word dictionary, alongside catalogue metadata, selected vocabulary links and grammar aggregates. Sentence translations, learning insights, prepared lessons and reconstructable lyric occurrence indexes are not durable records. Reuse accepted dictionary enrichment and permitted in-memory analysis. The narrowly scoped source-excerpt browser exception is defined by the [lyric retention decision](decisions/lyric-retention.md); it does not authorize saved translated activities and is not implemented by the inspector.

The [PostgreSQL/Prisma design](../../docs/design/database/README.md) remains the target. No runtime Prisma client or accepted-dictionary writer is present. Old testing data and IDs need no migration; they remain recoverable from Git history if needed for historical inspection.
