# Feature inventory

Evidence: source inspected on 2026-11-30. "Present in source" does not mean verified end to end. The [project README](../../README.md) describes this as a historical, unmaintained application and records earlier runtime and validation failures.

| Capability | What exists in source | Evidence / limits |
| --- | --- | --- |
| Song catalogue | Fetch songs and filter by title or interpreter | [Selector](../../app/songs/page.tsx); depends on the songs API and configured data source |
| Song activity | Cached content with API fallback, video player, and playback controls | [Activity](../../app/songs/[id]/page.tsx); runtime not checked here |
| Sentence modes | Show all, hide sentence translations, or listening practice | [Sentence](../../components/Sentence.tsx); listening mode includes input and answer feedback |
| Word exploration | Select tokens and show translation details | [Sentence](../../components/Sentence.tsx), [TokensTranslations](../../components/TokensTranslations.tsx); depends on enriched token data |
| Answer comparison | Normalize case, diacritics, whitespace, and selected punctuation before equality comparison | [Sentence](../../components/Sentence.tsx); not a complete spelling or comprehension assessment |
| Content enrichment | Pipeline steps for sentences, senses, cognates, slang, and grammar | [Pipeline](../../lib/pipelines/ContentProcessingPipeline.ts); ingestion and external AI calls unverified |

Types and pipeline branches also describe book excerpts and video transcripts. They do not establish complete user-facing experiences for those content types. New proposed features belong in [tasks](../tasks/README.md) until implementation evidence supports adding them here.

Update this page when observable behavior or a documented limitation changes, not after every internal refactor. Link to new verification evidence and keep source inspection distinct from runtime checks.
