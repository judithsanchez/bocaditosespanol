# Architecture

Evidence: source inspected on 2026-11-30 during [frontend removal](../tasks/remove-frontend.md). Runtime processing remains unverified.

The repository is now a TypeScript processing core without a web server. Next.js pages and API handlers, React components, hooks, theme, and web assets were removed. No alternative framework or CLI was added.

| Area | Responsibility | Source |
| --- | --- | --- |
| Read service | JSON from local files or configured GitHub Pages | [ReadDatabaseService](../../lib/services/ReadDatabaseService.ts) |
| Write service | JSON persistence in the configured directory | [WriteDatabaseService](../../lib/services/WriteDatabaseService.ts) |
| Processing | Formatting, token identification, AI enrichment, persistence | [ContentProcessingPipeline](../../lib/pipelines/ContentProcessingPipeline.ts) |
| Schemas and types | Content, sentences, tokens, processing state | [Types](../../lib/types/) |
| AI integration | Provider selection and Gemini | [Factory](../../lib/factories/AIProviderFactory.ts), [Provider](../../lib/providers/GeminiProvider.ts) |

The read service selects local JSON when `NEXT_PUBLIC_READ_LOCAL_FILES` is `true`; otherwise it uses native fetch against the configured remote base. The legacy variable name is preserved. Read failures return `null`. [DatabaseConfig](../../lib/config/DatabaseConfig.ts) contains a machine-specific local path; inspect before data access.

The pipeline validates input, runs processing steps, and persists through the write service. It may invoke external AI and write files. There is no longer an HTTP ingestion endpoint. Core schema/type inconsistencies remain; see [development](development.md).

Preserve TypeScript, npm, existing core and data conventions. Historical diagrams and [memory-bank](../../memory-bank/) describe the earlier application and are not current architecture evidence. Recovery of removed web code is through Git history.
