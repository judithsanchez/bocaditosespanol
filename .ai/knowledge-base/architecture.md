# Architecture

Verified 2026-12-03 during [legacy cleanup](../tasks/legacy-cleanup-unit-tests.md): replacement unit tests and focused type checking pass; live linguistic/provider integration remains unverified.

The repository is now a TypeScript processing core without a web server. Next.js pages and API handlers, React components, hooks, theme, and web assets were removed. No alternative framework or CLI was added.

| Area | Responsibility | Source |
| --- | --- | --- |
| Read service | JSON from local files or configured GitHub Pages | [ReadDatabaseService](../../lib/services/ReadDatabaseService.ts) |
| Write service | JSON persistence in the configured directory | [WriteDatabaseService](../../lib/services/WriteDatabaseService.ts) |
| Song processing | Source preparation, dictionary reuse, catalogue/lesson plans, validated completion and memory reuse | [SongOrchestrator](../../lib/pipelines/song/README.md) |
| Legacy enrichment | Six unreplaced AI steps; no coordinator integration | [Retirement map](../../lib/pipelines/ContentProcessingPipeline.md) |
| Schemas and types | Content, sentences, tokens, processing state | [Types](../../lib/types/) |
| AI integration | Provider selection and Gemini | [Factory](../../lib/factories/AIProviderFactory.ts), [Provider](../../lib/providers/GeminiProvider.ts) |

The read service selects local JSON when `NEXT_PUBLIC_READ_LOCAL_FILES` is `true`; otherwise it uses native fetch against the configured remote base. The legacy variable name is preserved. Read failures return `null`. [DatabaseConfig](../../lib/config/DatabaseConfig.ts) contains a machine-specific local path; inspect before data access.

The new coordinator performs no AI, network or persistence calls. Its callers must supply source text, accepted dictionary snapshots, policies and analysis results. The old coordinator is removed. Retained legacy services can still access external providers/files if explicitly invoked; they are not adapters for the new flow. There is no HTTP ingestion endpoint. Legacy schema/type inconsistencies remain; see [development](development.md).

Preserve TypeScript, npm, existing core and data conventions. Historical diagrams and [memory-bank](../../memory-bank/) describe the earlier application and are not current architecture evidence. Recovery of removed web code is through Git history.

2026-12-04: the [temporary inspector](../../tools/song-inspector/README.md) adds a loopback-only developer server, static UI and LRCLIB fetch for the selected record. It uses the replacement coordinator and an explicitly empty dictionary snapshot; no product ingestion/database adapter or frontend framework was added. Full tests and types now pass; retained AI enrichers remain unintegrated.
