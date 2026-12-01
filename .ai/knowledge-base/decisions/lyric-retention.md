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

## Fragment-based lessons: additional mitigation direction

On 2026-12-01 the user also selected fragment-based lyric presentation as an intended mitigation. Prefer limited excerpts supporting original language explanations and independent practice examples. This is a product direction, not implemented behavior or established legal protection.

Showing the whole song one fragment at a time is not assumed to satisfy quotation rights. Exact excerpt limits and cumulative coverage remain to be designed; there is no automatic safe word count. Public access, source permissions, attribution and the lesson's actual purpose must be assessed. See the [Dutch legal research](../../research/netherlands-public-lyrics-teaching.md), which also records the proposed word-to-song/grammar index as an unresolved option.

## Alternatives and tradeoffs

Browser lyric caching, including sessionStorage and expiring localStorage, is deferred. Memory-only use requires a new fetch after reload but minimizes retained lyric data. Progress and vocabulary supply continuity without saving lyric text.

## Consequences and verification

The [LRCLIB prototype](../dependencies/lrclib.md) verified live loading and session clearing; full application enforcement and progress persistence are not implemented. Future implementation must check persistence, logging and telemetry boundaries and confirm that stored records cannot reconstruct songs. Existing core JSON persistence does not automatically meet this decision.

Risk objective: minimize exposure. This architecture and fragment presentation do not establish permission or cap liability at removal of the app. No warning before a claim is assumed. The intended audience is anyone on a public website; public-release permissions remain unresolved. The [Dutch/EU legal research](../../research/netherlands-public-lyrics-teaching.md) now supplies the jurisdiction-focused assessment, including damages and legal costs; earlier US examples are not a Dutch liability estimate.

Sources checked 2026-12-01: [Dutch/EU legal research and primary sources](../../research/netherlands-public-lyrics-teaching.md), [API research](../../research/youtube-synchronized-lyrics.md). Revisit if offline access, lyric caching, fragment policy, indexing, provider terms or public-release scope changes.
