# Dictionary quality, feedback, and relationships

Product direction confirmed on 2026-12-01. This note records future behavior, not implemented capabilities. See [data relationships](data-model.md) for the current model and [orchestrator](orchestrator.md) for the existing processing flow.

## Incremental enrichment and quality

The dictionary should improve over time and reusable information should be prepared ahead of learner use. D41/D42 (2026-12-02) supersede the earlier all-enrichments-before-opening requirement: minimum word readiness requires a supported English dictionary meaning and a known part of speech. Further grammar, usage and cognate enrichment can remain incomplete without disabling an otherwise ready word or lesson. Continue collecting the agreed dictionary information and all supported forms; learner readiness is not a claim of complete dictionary enrichment. Reuse completed work and revisit missing/questioned information. Slang and cognate/false-friend labels remain meaning-specific.

### Readiness before opening a song

D41/D42 accepted 2026-12-02: required source material, sentence translations and learning-insight analysis retain their lesson-level preparation rules. Each word is independently available when it has a supported dictionary meaning in English and a known part of speech. A sentence-specific sense choice, tense/person and further enrichment are not minimum requirements. An unavailable word stays visible but non-clickable. A preparation wait is acceptable; no latency guarantee is established.

Do not publish required lesson-level results as ready before they are complete. Word failures are isolated under D42, so an otherwise prepared lesson can contain non-clickable words. No promise of live incremental updates is introduced. Completing insight analysis may yield no insight for a sentence. Keep word availability distinct from completion of every dictionary enrichment category.

D39 keeps supported grammar categories available independently of unresolved categories; missing or uncertain counts are not zero or complete counts. D40/D41 gate only words missing their minimum required information, while D42 isolates word failures. Do not mark optional categories complete merely because a word is usable. See [current product intent](product-intent.md).

### Preparation failures

D42 accepted 2026-12-02: retry temporary failures automatically within a limit and preserve successful work within retention boundaries. An isolated word-analysis failure disables only that word if its minimum is unavailable, not the whole lesson. Missing source material, required sentence translations or another required lesson-wide result keeps the lesson unavailable and offers retry. Optional enrichment failures do not disable a word whose minimum information is ready. Never save failed analysis as complete. Retry counts, delay and error classification remain implementation choices.

### Cache reuse and cancellation

Reuse prepared activity results while they remain in permitted session memory, without restarting processing merely to check for lyric changes. Once they are unavailable, regenerate translations/insights while reusing completed dictionary data. A browser-cached source excerpt is not a cached prepared lesson: D16 forbids persistent sentence translations. Catalogue grammar aggregates are independent of this temporary activity cache.

Show preparation status and let the learner cancel preparation and choose another song. Request cancellation mechanics and treatment of already running provider work are implementation choices.

### Initial song catalogue

Confirmed on 2026-12-01: initially, users choose from a supplied song catalogue rather than submit arbitrary YouTube songs. Catalogue references are distinct from a server-side history of completed processing.

D43/D44, accepted 2026-12-02: prepare grammar classifications and reusable dictionary information ahead of grammar-filtered catalogue discovery. Learners filter songs and choose a result; the application then examines lyrics temporarily to select relevant excerpts and prepare translations on demand. This does not introduce stored lyric positions, source text or sentence translations. Timing of jobs, selection limits and no-match handling remain open.

Workshop clarification D27 (2026-12-02) supersedes the ID-only scope: the song record includes its YouTube video ID, title and one or more artists, plus grammar-frequency and selected vocabulary relationships. This identifies the video, not a verified lyric-source match. Any additional identifier needed for reliable pairing remains open.

Recommended catalogue behavior: associate each item with its intended recording and lyric-source record; do not treat live performances, remixes, covers, and studio recordings as interchangeable. Cached learning material should correspond to the selected pairing. The catalogue-maintenance process and pairing verification remain open; a catalogue entry alone does not establish verified synchronization. This direction neither authorizes lyric persistence nor introduces a human approval gate for enrichment.

If a catalogue video or lyric source becomes unavailable, mark the song unavailable and let the learner choose another song.

## Automatic quality checks

Structured outputs and Zod validation should establish response structure and field validity. Application checks must also verify expected IDs and result coverage. These checks cannot establish linguistic accuracy. Evals are planned for later to assess the quality of meanings, translations, grammar, and usage; no evaluation suite or passing threshold was chosen in this discussion.

## Enrichment triggers and future owner feedback

Iteration boundary confirmed 2026-12-01: the user froze optimization of this refresh/update workflow for later (D18). Owner refresh triggers, feedback-driven updates, scheduling, detailed rollback and history-retention design below are retained as future direction. They do not expand this iteration beyond initial enrichment, validation and reuse. Basic source/version/completeness metadata remains in scope.

Confirmed on 2026-12-01: the owner can manually trigger enrichment, while AI performs the analysis and updates with automatic checks. Routine enrichment must not depend on manual editing, review, or approval. Scheduled enrichment is a future capability; no schedule has been selected or created.

Learner reporting is out of scope. The owner can select a word or expression and store a short comment, such as an incorrect-meaning report, attached to that entry. These hosted comments guide a later enrichment run the owner triggers; commenting does not itself launch an update or require the owner to rewrite the entry. Storage and access implementation remain undecided; keep lyric content out of comments under the retention policy.

The owner can choose the enrichment category, such as grammar, expressions, or relationships, instead of redoing everything. Exact controls remain undecided.

Confirmed: preserve previous entry versions so bad updates can be undone. Include checks against a small set of known-good examples in the later owner-triggered enrichment process before applying changes broadly; no separate manual approval gate is required. Check revisions automatically. Keep completeness and quality evidence separate. A single numerical quality score and AI self-confidence are not established measures of correctness. Future owner feedback and confirmed mistakes may inform targeted enrichment and eval cases. Scoring, prioritization, revision acceptance rules, and retry policy remain open.

## Interesting vocabulary linked to songs

D36 accepted 2026-12-02: choose featured vocabulary automatically, with optional owner additions/removals and no mandatory review gate. Keep explicit owner choices distinct from automatic selection so recomputation does not silently undo them. This is not a request to implement refresh controls or add an AI step.

Selected words or meanings may reference songs that showcase interesting vocabulary, using identifiers such as a YouTube ID. This supports discovery and learning, rather than marking a word as defective or establishing that a song has already been processed. D35 (2026-12-02) requires the canonical word link and permits an additional supported meaning link; retain only the word link when the meaning is uncertain, without restricting access to the other dictionary meanings.

Later discovery should also support grammatical-topic occurrence counts, including combined criteria such as reflexive preterite and present subjunctive. The user selected full-song temporary analysis on 2026-12-01. Persist aggregates, not sentences or occurrence positions; track coverage so incomplete analyses are not mistaken for complete counts. D28/D30 (2026-12-02) count repeated passages once when their words match, ignoring capitalization and extra whitespace. Changed wording stays distinct; exact segmentation remains open. D27 brings the [song model](database-design.md#minimal-song-reference-and-future-grammar-discovery) into the current concrete-schema design, with detailed counting rules still open. Do not store lyrics or sentence translations in the database.

Current featured vocabulary includes supported slang and regional meanings. Expression links remain future scope under D10; temporary sentence insights may explain idioms without creating expression records. Detailed selection criteria remain undecided. References follow the [retention decision](decisions/lyric-retention.md); no complete ordered word list or reconstructable lyric index is permitted.

## Two layers for word relationships

The agreed direction separates initial word analysis from a later relationship-enrichment flow:

1. Code proposes candidate groups using available grammatical information and language rules. Similar spelling alone does not confirm a relationship.
2. AI verifies candidates and supplies the relationship type and explanation. Distinguish inflections (such as a conjugated form or plural) from derivations (a related word with a different lexical role).

Keep individual written-form entries while connecting them. This flow can operate on dictionary entries without reprocessing songs. A separate song-context analysis may be needed to associate a selected meaning with a song.

Select affected groups using new words or changed analyses, reusing confirmed relationships. Relationship enrichment should support owner-triggered runs, with scheduled runs later; arrivals or changes do not by themselves imply an agreed automatic launch trigger. Exact grouping rules, ambiguity handling, and validation remain to be designed. Candidate groups should not be presented as confirmed relationships before verification.

## Expressions linked to individual words

Iteration boundary confirmed 2026-12-01: this section is a **future-iteration direction**, not current implementation scope. The user retained the expression/component model for later and excluded expression generation, detection and persistence from this iteration. Do not ask AI to generate expressions per dictionary word. No source of canonical expression records is selected. See D09/D10 and the retained diagram in the [design workshop](database-design.md). Existing sentence insights may still explain expressions within the activity retention boundary.

Confirmed on 2026-12-01: include multiword expressions as dictionary entries with their own meanings and explanations, linked to their component word entries. Learners should be able to explore both the expression as a whole and the individual words. An expression's meaning must not be assumed to equal the combined translations of its words.

For example, `echar de menos` can have an expression entry linked to `echar`, `de`, and `menos`. Store the independent expression, not the source lyric sentence; the existing retention decision still applies. This is intended model behavior, not an implemented expression schema or detection step. Inflected variants such as `te echo de menos` and `te echamos de menos` should link to the same canonical expression, `echar de menos`. Detection mechanisms and enrichment scheduling remain open.

## Unfamiliar and uncertain words

D40/D41 supersede tentative word explanations: keep original text visible but disable details when a supported English dictionary meaning or known part of speech is unavailable. Optional grammar/enrichment gaps alone do not disable a ready word, and selecting a sentence-specific sense is not required. Preserve supported dictionary alternatives rather than invent a contextual choice. Do not silently correct lyrics or store guessed interpretations as dictionary facts.

Names, vocal sounds and invented forms must not automatically become ordinary dictionary entries. D37 still forbids creating entries/song-word links from guessed identity or POS. Multiple already supported dictionary alternatives are not themselves an unready word: D41 requires supported English meanings and known POS, not a unique contextual lemma/sense choice. D42 isolates word-analysis failures; distinguish failure, uncertainty and optional enrichment gaps internally. No UI component is selected.

## Open topics

- Expression detection and canonicalization mechanisms.
- Detailed selection criteria for attaching a song reference.
- Evaluation examples and thresholds, conflicting revision handling, comment storage, and trigger controls.
- Preparation latency/cost limits, concurrency, and future enrichment schedules.

No runtime changes, AI jobs, or data migrations were performed to create this note.

## English comparison words

D25 accepted 2026-12-02: record the particular English comparison word and its assessment for a Spanish meaning, separately from that meaning's valid English translations. A misleading English comparison need not be a translation. Avoid a word-wide cognate/false-friend flag without a comparison target. Exact assessment fields remain part of the contract design; see the [meaning model](database-design.md#current-piece-meanings-usage-and-english-comparisons).

## Regional usage

Confirmed on 2026-12-01: use one shared dictionary across Spanish varieties. Attach regional information to specific meanings of words and expressions, rather than categorizing the entire entry by a single region. Distinguish geographic usage from register, such as informal or slang. Leave region unspecified when evidence is insufficient instead of guessing. Continue showing all meanings; no regional priority was selected.

This is intended behavior. Source inspection on 2026-12-01 found language variants in content metadata but no explicit regional fields in the token or sense types. Regional evidence requirements and enrichment implementation remain open.
