---
status: accepted
date: 2026-12-01
---

# Excerpt lessons; browser-local excerpt cache and independent vocabulary

## Supersession — 2026-12-05

The [separate translation workflows decision](translation-workflows.md) overrides the historical no-translation-cache rule and permits admin-only persistence of full lyrics and both translations with run history. Normal users must never receive those admin records. The remaining text records earlier decisions and rationale; conflicting blanket retention statements are historical, not the current rule.

## Context

Bocaditos needs interactive song exercises without retaining a lyric collection. The user confirmed this direction on 2026-12-01. This records a product decision, not completed implementation or legal clearance.

## Desired outcome and data boundary

The owner curates excerpts for a free public Spanish-learning experience using official YouTube embeds and LRCLIB. Learners interact with the chosen material; owner control of selection and cache eligibility remains. D38, confirmed 2026-12-02: different lessons may select any relevant passage even if cumulative exposure could cover the whole song. Each individual lesson remains excerpt-only. D44 clarifies that learners filter/select songs, then the application examines lyrics and chooses relevant excerpts under the owner’s policy. Exact selection rules and excerpt length remain undecided.

## Decision and rationale

The 2026-12-01 decision selected lyric excerpts and owner-controlled browser caching. D38 (2026-12-02) replaces only its prohibition on cumulative whole-song exposure: excerpts may vary across lessons, with no cumulative coverage cap currently selected. It does not permit a full-song lesson or broader caching. Persist independent words/lemmas linked to song IDs as project data, not as a learner save-word feature. Full lyric payloads remain transient.

- Do not persist lyrics or excerpts on the application server, in logs, analytics or backups. The selected exception is browser-local excerpt storage.
- Persist independent vocabulary with unordered song-ID associations; do not save ordered words or positions that reconstruct songs. Use original or appropriately licensed definitions/examples.
- No learner progress saving. Completion, scores, mastery and playback-resume persistence are out of scope. This supersedes the earlier progress-persistence decision.
- No learner feature for saving interesting words. The independent word-to-song index is project data; its storage location/schema remains undecided.
- Display and cache eligibility are separate owner-controlled choices. Only explicitly selected excerpts may enter localStorage; do not automatically cache every displayed excerpt or full fetched lyrics.
- Excerpt length, cache duration, size limits, removal controls and rights-withdrawal handling remain unresolved. Cross-lesson cumulative exposure is allowed under D38; this does not automatically make every displayed excerpt cache-eligible. localStorage does not expire automatically; expiry must be implemented explicitly.
- Grammar-topic occurrence counts were introduced under D21; D27 (2026-12-02) brings their concrete schema, artist/title metadata and selected vocabulary associations into current design scope. Implementing analysis remains separate work. The user explicitly selected full-song temporary processing on 2026-12-01; only aggregates would persist, without lyric text, ordered occurrences, timestamps or positions. Detailed schema and counting rules remain proposed. This does not expand excerpt display/cache permissions.

Clarification D16 on 2026-12-01: literal and natural sentence translations are delivered as temporary activity results and must not be durably stored, including in browser translation caches. The source-excerpt localStorage exception does not extend to those translations. See the [classification-first decision](classification-first-enrichment.md); no cache implementation changed.

## Provider selection and accepted risk

On 2026-12-01 the user selected free LRCLIB for the current personal, for-fun project and explicitly accepted the unresolved lyric-rights risk after reviewing the research. Keep Musixmatch only as a future licensing lead; no paid-provider integration or further licensing investigation is currently requested. Personal motivation does not change the previously selected public audience.

Continue with selected lesson excerpts, browser-local excerpt caching and independent vocabulary linked by song IDs. This acceptance does not establish legal permission, change the documented evidence, or mean the design is implemented. Preserve the research for future reconsideration rather than repeatedly reopening the same provider choice without new evidence or a scope change.

## Legal assessment and alternatives

Scope note, 2026-12-02: the assessment below predates D38's cumulative-exposure change. Its evidence remains historical; no new legal conclusion was reached for rotating excerpts. The owner reaffirmed excerpt-only lessons for now, with a paid service a possible future direction. See [current product intent](../product-intent.md).

This is the chosen product direction, not legal clearance. Browser-local caching is persistent reproduction; user-side location does not itself establish an exemption. Limited excerpts supporting original explanations are a potential quotation-based approach, subject to purpose, proportionality, lawful publication and attribution. There is no safe percentage or word count, and less than 100% does not automatically qualify.

The [Dutch legal research](../../research/netherlands-public-lyrics-teaching.md) separates the accepted direction from legal findings. A licensed catalogue is a deferred alternative, not a prerequisite the user has adopted. Any provider agreement must cover excerpts, exercises, processing and local caching.

## Consequences and verification

The accepted [contextual word-processing decision](contextual-word-processing.md) requires the original word, containing sentence and identified occurrence as standard analysis inputs, including AI word analysis/enrichment. Processing context is temporary input, not permission to persist lyric sentences, prompts or contextual occurrence records. Only independent accepted lexical facts enter dictionary storage. The existing owner-selected browser excerpt exception remains unchanged.

The [LRCLIB prototype](../dependencies/lrclib.md) verified live loading and session clearing; the selected excerpt cache and full application enforcement are not implemented; learner progress saving is excluded. Future implementation must check persistence, logging and telemetry boundaries and confirm that stored records cannot reconstruct songs. Existing core JSON persistence does not automatically meet this decision.

Risk objective: minimize exposure. This architecture and fragment presentation do not establish permission or cap liability at removal of the app. No warning before a claim is assumed. The intended audience is anyone on a public website; public-release permissions remain unresolved. The [Dutch/EU legal research](../../research/netherlands-public-lyrics-teaching.md) now supplies the jurisdiction-focused assessment, including damages and legal costs; earlier US examples are not a Dutch liability estimate.

Sources checked 2026-12-01: [Dutch/EU legal research and primary sources](../../research/netherlands-public-lyrics-teaching.md), [API research](../../research/youtube-synchronized-lyrics.md). Revisit if offline access, lyric caching, fragment policy, indexing, provider terms or public-release scope changes.
