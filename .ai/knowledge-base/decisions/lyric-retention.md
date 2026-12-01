---
status: accepted
date: 2026-12-01
---

# Memory-only lyrics; persistent progress and independent vocabulary

## Context

Bocaditos needs interactive song exercises without retaining a lyric collection. The user confirmed this direction on 2026-12-01. This records a product decision, not completed implementation or legal clearance.

## Decision and rationale

- Fetch lyrics on demand into browser page memory. Keep lyric sentences, translations, ordered tokens and song-derived exercise text transient too.
- Do not persist lyric content in server storage, localStorage, sessionStorage, IndexedDB, service-worker caches, logs, analytics, error reports or backups. Use no-store requests where supported; exclude lyric payloads from the existing persistence pipeline.
- Clear application references on song change and lesson exit. Browser memory management is not a guarantee of physical secure erasure.
- Persist progress using non-lyric identifiers and values: video/provider IDs, playback position, completion and scores. Do not store quoted answers or enough ordered token/position data to reconstruct lyrics.
- Persist independent vocabulary: words/lemmas, grammatical facts, learner mastery, and independently authored or appropriately licensed definitions/examples. Do not use lyric sentences as saved examples or reconstruct songs through word ordering.
- Restore progress on a return visit and refetch lyrics. Missing or changed provider records must be handled; offline lyric access is not supported.
- The persistence location/schema for progress and vocabulary remains to be selected. This decision grants no authorization to delete or migrate existing test data.

## Alternatives and tradeoffs

Browser lyric caching, including sessionStorage and expiring localStorage, is deferred. Memory-only use requires a new fetch after reload but minimizes retained lyric data. Progress and vocabulary supply continuity without saving lyric text.

## Consequences and verification

The [LRCLIB prototype](../dependencies/lrclib.md) verified live loading and session clearing; full application enforcement and progress persistence are not implemented. Future implementation must check persistence, logging and telemetry boundaries and confirm that stored records cannot reconstruct songs. Existing core JSON persistence does not automatically meet this decision.

Risk objective: minimize exposure. This architecture does not establish permission or cap liability at removal of the app. No assumption of a warning before a claim is accepted. US law, for example, provides damages as well as injunctions; takedown safe harbors have eligibility conditions and cannot be assumed to cover this product. Applicable jurisdiction and public-release permissions remain unresolved.

Sources checked 2026-12-01: [copyright remedies](https://www.copyright.gov/title17/92chap5.html#504), [conditional safe harbors](https://www.copyright.gov/512/), [project research](../../research/youtube-synchronized-lyrics.md). Revisit if offline access, lyric caching, provider terms or public-release scope changes.
