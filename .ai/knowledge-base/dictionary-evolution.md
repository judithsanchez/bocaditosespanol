# Dictionary quality, feedback, and relationships

Product direction confirmed on 2026-12-01. This note records future behavior, not implemented capabilities. See [data relationships](data-model.md) for the current model and [orchestrator](orchestrator.md) for the existing processing flow.

## Incremental enrichment and quality

The dictionary should improve over time. A large dictionary batch should be enriched ahead of learner use. Newly encountered words must complete all initial enrichment before their song activity opens; later relationship enrichment and improvements can continue over time. This supersedes the earlier proposal to open with basic meanings while initial grammar remained incomplete. Reuse completed work and revisit missing or questioned information rather than regenerate an entire entry unnecessarily. Slang and cognate/false-friend labels should attach to individual meanings when they differ, rather than indiscriminately label the whole word.

### Readiness before opening a song

Confirmed on 2026-12-01: the song learning activity opens only when required sentence translations, the learning-insight analysis, and all initial enrichment for new words (meanings, grammar, slang, and cognates) are ready. Reuse available cached results and dictionary information; otherwise show a preparation state before opening the activity. A preparation wait is acceptable, but no latency guarantee has been established.

Do not open an incomplete activity and fill in required information during use. Subsequent dictionary improvements and word relationships can happen later; this does not defer the required initial enrichment of new words. Completion of insight analysis does not require an insight on every sentence: the existing insight instructions intentionally select useful learning opportunities. This readiness rule is product intent, not an implemented gate.

Clarification D23 accepted 2026-12-02: completed analysis that leaves grammar genuinely unresolved does not block the song when other required preparation is complete. Hide all song-level grammar information, without learner-facing uncertainty labels or alternative analyses; retain translations and supported word meanings. Keep unresolved status internally and do not label it complete or convert absent grammar counts to zero. This is a specific exception to the earlier readiness wording, not permission to skip analysis or ignore provider failures.

### Preparation failures

Confirmed on 2026-12-01: retry temporary preparation failures automatically with a limit. Preserve successful work for reuse within the applicable retention boundaries. If required information is still unavailable after retries, show that the song could not be prepared and offer a retry action. Keep the incomplete activity closed, and do not save failed word enrichment as complete. Retry counts, delay, and classification of temporary failures remain implementation choices. This is intended behavior, not verification of the existing batch retry implementation.

### Cache reuse and cancellation

Confirmed on 2026-12-01: if a song is already processed in the available user-device cache, reuse it without starting sentence or word processing again. Do not automatically restart processing merely to check for lyric changes. If cached results are absent, prepare the material again while reusing the shared dictionary. This does not establish a server-side processed-song registry; cache contents remain governed by the retention decision.

Show preparation status and let the learner cancel preparation and choose another song. Request cancellation mechanics and treatment of already running provider work are implementation choices.

### Initial song catalogue

Confirmed on 2026-12-01: initially, users choose from a supplied song catalogue rather than submit arbitrary YouTube songs. Catalogue references are distinct from a server-side history of completed processing.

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

Initial interesting-vocabulary categories are expressions, slang, and regional meanings, confirmed on 2026-12-01. More detailed selection criteria and automation remain undecided. Retain references within the boundaries of the [lyric retention decision](decisions/lyric-retention.md); this feature does not authorize saving a complete ordered word list or reconstructing lyrics from dictionary associations.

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

Confirmed on 2026-12-01: distinguish explaining an item in an activity from accepting it into the shared dictionary. Check existing entries and related forms first. Recognized words, slang, regional forms, and contractions can be enriched and saved. For ambiguous or possibly mistaken forms, explain the likely interpretation with explicit uncertainty in the activity; do not silently correct source lyrics or save a guessed meaning as established dictionary knowledge.

Names, vocal sounds, and invented forms must not automatically become ordinary dictionary entries. Uncertain candidates may be revisited through enrichment without mandatory manual review; how candidates are represented and retained remains open and subject to the lyric-retention policy. A clearly communicated uncertainty can count as a handled activity item, whereas a failed AI request cannot. This qualifies the word-analysis readiness requirement without allowing failures to masquerade as completed analysis. Detection and acceptance checks are future implementation work.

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
