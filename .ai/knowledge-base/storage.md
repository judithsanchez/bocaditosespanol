# Storage and data lifecycle

Implementation reviewed 2026-12-04 during [obsolete-project cleanup](../tasks/remove-obsolete-project.md). Product retention rules remain in the linked decisions.

## Current implementation

The old JSON read/write services, hardcoded database path and three historical test snapshots have been removed. They were disconnected from the replacement pipeline. No production database, migration or external data store was changed.

The current pipeline and inspector keep source text, source ranges, occurrences, annotations, translations and prepared activities in memory only. The inspector sends no-store responses and provides no source export, browser persistence or database writer. Clear memory or process disposal removes the application caches. Browser/OS-managed state and third-party request retention are outside these application guarantees.

The public pinned UniMorph/ELELex datasets, compiled inspector code and content-free Claude usage ledger live under ignored `logs/`. They are not lyric storage. Kaikki/morphology result caches remain in process memory.

## Product retention boundary

The [separate translation workflows decision](decisions/translation-workflows.md), accepted 2026-12-05, governs the revised target: user API translations are cached in browser localStorage (duration undecided), while admin-only database records may retain full lyrics and contextual/literal translations with separate run history. Admin content must never serve user requests. User display remains excerpt-based; translation processing scope is undecided.

Independent dictionary, catalogue metadata and grammar aggregates remain separate persistent assets. The older blanket memory-only translation rule is superseded to the extent defined in that decision. Current tools still implement only transient results; neither browser translation caching nor admin persistence exists yet.

The [PostgreSQL/Prisma design](../../docs/design/database/README.md) remains the target. No runtime Prisma client or accepted-dictionary writer is present. Old testing data and IDs need no migration; they remain recoverable from Git history if needed for historical inspection.

## Inspector versus dictionary — 2026-12-05

[Inspection cleanup](../tasks/inspector-data-cleanup.md) verifies that statuses, source-native payloads, source offsets and occurrence IDs are transient reports. Strict dictionary-write/form-analysis contracts reject those fields. Canonical dictionary identity and written spelling now reject uppercase or non-NFC values; lyric occurrences preserve original spelling. Provider attribution remains independent evidence, not duplicated source payload. No database tables were removed or migrated because there is still no runtime writer. UI presentation now omits JSON, routing controls and unsupported/empty paradigms; this does not discard supported backend grammar evidence.

## Local token runner retention — verified 2026-12-05

The new [admin token runner](../../tools/token-run/README.md) supersedes memory-only statements for this tool: ignored `.local/token-runs/` holds validated contextual AI checkpoints, successful dictionary evidence and the last reconciled report. Writes are atomic and owner-only. Successful dictionary lookups expire after seven days; AI checkpoints remain until locally removed or invalidated by prompt/input changes. The last report omits full lyric source, but contextual identity checkpoints contain sentence context. Never commit this directory. No accepted dictionary or production Prisma writes occur.

## Local PostgreSQL dictionary — verified 2026-12-05

The [database runtime](../../lib/database/README.md) persists canonical independent lexical records in ignored `.local/postgres/`. It uses a private Unix socket with peer authentication and no TCP listener. No lyrics, native source payloads, sentence offsets or occurrence IDs enter dictionary tables. AI-only senses and identity mappings remain candidates; accepted programmatic entries/analyses and meanings support dictionary-first reuse. Raw admin context remains confined to the existing ignored AI checkpoints. No production connection or automatic backup schedule is configured. Earlier no-runtime-writer statements are historical.
