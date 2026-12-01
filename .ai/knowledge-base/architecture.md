# Architecture

Evidence: source inspected on 2026-11-30. This describes implementation structure, not a verified working deployment.

## Code map

| Area | Responsibility | Source |
| --- | --- | --- |
| App Router pages | Song selection and learning activity | [app/songs](../../app/songs/) |
| Route handlers | Songs, content, and token API access | [app/api](../../app/api/) |
| Components | Sentence modes, token detail, controls, and styled UI | [components](../../components/) |
| Read service | JSON data from local files or configured GitHub Pages | [ReadDatabaseService](../../lib/services/ReadDatabaseService.ts) |
| Write service | JSON persistence under the configured data directory | [WriteDatabaseService](../../lib/services/WriteDatabaseService.ts) |
| Processing pipeline | Sentence formatting, token identification, AI enrichment, and persistence | [ContentProcessingPipeline](../../lib/pipelines/ContentProcessingPipeline.ts) |
| Schemas and types | Content, sentences, tokens, and processing state | [lib/types](../../lib/types/) |
| AI provider | Provider selection and Gemini integration | [AIProviderFactory](../../lib/factories/AIProviderFactory.ts), [GeminiProvider](../../lib/providers/GeminiProvider.ts) |

## Main flows

The song selector fetches `/api/songs`, filters titles and interpreters in the browser, and fetches content before storing it in localStorage and navigating to the activity. The activity reads the cache or fetches `/api/content/<id>`, then renders the video and sentences. See the [selector](../../app/songs/page.tsx) and [activity](../../app/songs/[id]/page.tsx).

The read service selects local JSON when `NEXT_PUBLIC_READ_LOCAL_FILES` is `true`; otherwise it fetches from the configured GitHub Pages base. Read errors return `null` at the service boundary. Local storage paths come from [DatabaseConfig](../../lib/config/DatabaseConfig.ts), which currently includes a machine-specific absolute path. Repository data files do not by themselves establish which source the running app reads.

The content POST handler invokes a pipeline that validates input, runs processing steps, and saves sentences, content, and new tokens through the write service. This path can call an external AI provider and write files. Its runtime success is unverified, and the [development note](development.md) points to a known schema-import build failure. Do not infer a working ingestion feature from pipeline classes alone.

## Boundaries

Preserve the existing Next.js, TypeScript, npm, and styled-components conventions. Historical diagrams and patterns in [memory-bank](../../memory-bank/) can explain intent but are not authoritative for current behavior. Inspect source before promoting their claims.
