# Core product intent

Confirmed 2026-12-02 from the owner's [review answers](product-review.md) and follow-up clarifications. Future product requirements, not implemented behavior. This page records the current learner experience; detailed storage and analysis decisions remain in their linked notes.

## Confirmed

- Learners choose a song from the supplied catalogue and use a YouTube-based lesson with coherent lyric excerpts, natural English translations and literal translations. Full-song display is not current scope. Excerpt length remains open; a paid service is a possible later direction, not a selected integration.
- **D38 — Excerpts may vary across lessons.** Different lessons may use any relevant passage, even if repeated lessons could eventually cover the whole song. Each individual lesson still displays only an excerpt. This replaces the earlier cumulative-coverage prohibition. Owner-controlled excerpt policy and cache eligibility remain. D44 clarifies that the application examines lyrics and selects lesson excerpts after the learner chooses a song; selection limits and algorithm remain undecided. It does not expand persistence permissions. See [retention](decisions/lyric-retention.md).
- A selected learner level and activity should influence the information offered. The same song may support different grammar focuses and excerpts. Imperfect for one level and subjunctive for another are illustrative ideas, not an agreed curriculum mapping. The level scale, mappings and exact filtering remain open.
- **D39 — Keep supported grammar categories.** An unresolved category does not hide other supported categories for that song. Hide unresolved categories; retain their status internally. Missing/uncertain counts are not zero or complete counts. This supersedes D23's all-or-nothing grammar display rule; full-song analysis and existing counting rules remain.
- **D40/D41 — Word readiness is independent.** A supported dictionary meaning in English plus a known part of speech is enough. Tense/person and further grammar, slang, cognates and other enrichment are optional for availability. A sentence-specific sense selection is not required. Keep a word visible but non-clickable only when this minimum is missing, failed, flagged or unresolved; an optional-field problem does not disable an otherwise ready word. Readiness does not mean every enrichment is complete or accurate merely because a response passed validation.
- **D42 — Isolate word failures.** An isolated word-analysis failure disables only that word when its minimum is unavailable; the rest of a prepared lesson remains usable. Missing source material or required sentence translations blocks lesson preparation. Retry temporary failures within the existing bounded policy, preserve successful work and never label failed work complete. Other lesson-wide preparation requirements remain unless explicitly revised.
- **D43 — Prepare catalogue discovery ahead of use.** Analyze catalogue songs and prepare grammar summaries/reusable dictionary information before grammar-based discovery. Prepare chosen excerpts and their sentence translations on demand after song selection; no durable lyrics or sentence translations are introduced. Job scheduling and implementation remain undecided.
- **D44 — Filter songs, choose a song, then prepare excerpts.** Discovery filters operate on supported stored song classifications. After the learner chooses a result, examine that song’s lyrics temporarily, choose relevant excerpts using the activity/filter context, and prepare the lesson. Do not require the learner to request a particular passage. Filter presentation, combinations, ranking, selection limits and fallback if no suitable excerpt is found remain open.
- Clicking a ready word opens information appropriate to the level/activity. The dictionary retains its other supported meanings; their ordering and access in an activity remain undecided.
- **D24 reaffirmed:** show individual words separately, including `he` and `pensado`; no combined construction interaction is required. Internal compound recognition for grammar counts and optional sentence insights remain separate.

## Deliberately deferred

- UI: tooltip versus modal, mode layout, translation reveal, highlighting, playback synchronization controls and switching behavior.
- Teaching design: exact level scale, topic-to-level mapping, excerpt length/selection rules, recommendation ranking and thresholds. Organize the content first; do not invent these rules to finish the documentation.
- Catalogue operations: job scheduling, updates and the treatment of unanalysed songs outside grammar-filtered results. D43 settles advance classification; an unanalysed topic cannot be advertised as a supported match.
- Return-visit level preference and fallback when reliable synchronization is unavailable. No learner-progress feature is introduced.

## Design follow-up

The isolated Prisma/Zod/TypeScript drafts now represent D39–D44: per-topic availability, minimum word readiness, isolated word failure and separate catalogue/lesson contracts. The [alignment task](../tasks/backend-contract-alignment.md) records validation and diagram evidence. Runtime providers, adapters, selection algorithms, scheduling, migrations and frontend integration remain future work; this is not an implemented service.

The earlier excerpt policy's research conclusions have not been re-evaluated for D38. This records the owner's product choice, not a new legal assessment.
