# Task board

Task files are the source of truth for work status. This board is a small navigation view; update its row only when a task is added, its title changes, or its status changes. Do not create a second progress log here.

| Task | Status | Purpose |
| --- | --- | --- |
| [Dictionary components](dictionary-decompositions.md) | done | Reusable ordered components independent of songs |
| [All-token browser](all-token-browser.md) | done | Search recorded tokens and dictionary forms without a song |
| [Admin token meanings](admin-token-meanings.md) | done | Recorded tokens and reversible meaning curation |
| [Lyric playback synchronization](lyric-playback-sync.md) | done | Follow YouTube time using saved LRCLIB cues |
| [Automatic song translation](automatic-song-translation.md) | done | Include translation in processing and restore missing admin translations |
| [Optional song activity video](song-activity-video.md) | done | Center optional video, lyric and supporting text as one mobile group |
| [Owner token corrections](owner-token-corrections.md) | done | Scoped owner decisions and reusable spelling association |
| [Admin song review](admin-song-review.md) | done | Per-song saved processing results and owner review UI |
| [Associated word meanings](associated-word-meanings.md) | done | Resolve saved spelling associations for admin and learner reads |
| [LRCLIB admin panel](admin-lrclib-panel.md) | done | Lightweight search, recording selection and explicit token processing |
| [Admin UI database integration](admin-ui-database.md) | done | Replace frontend mocks with local admin reads |
| [Database read API](database-read-api.md) | done | Typed paginated learner/admin retrieval and saved activity reads |
| [Official UI foundation](ui-foundation.md) | done | Establish tokens and canonical specification without implementing frontend |
| [Song activity frontend](song-activity-frontend.md) | done | Build mock-backed catalogue and approved two-theme reading activity |
| [Design reference consolidation](design-reference-consolidation.md) | done | Save accepted themes, retire superseded mocks and compare song activity themes |
| [Admin translation explanations](admin-translation-explanations.md) | done | 76 translations persisted; six linguistic review flags |
| [Local dictionary persistence](local-dictionary-persistence.md) | done | PostgreSQL records and dictionary-first reuse |
| [One-run token coordinator](token-run-coordinator.md) | done | Automatic recovery, required gaps and reusable checkpoints |
| [Whole-song workflow audit](whole-song-workflow-audit.md) | done | Whole-song gaps and unattended processing readiness |
| [Recovered-word followup](recovered-word-followup.md) | done | Non-AI recovery enrichment, targeted AI gaps and broad review preview |
| [Contextual identity comparison](contextual-identity-comparison.md) | done | Contextual contracts and three-model round-1 comparison |
| [Identity routing correction](identity-routing-fix.md) | done | Preserve compound analyses and exclude reviewed English occurrences |
| [Lexical AI stages](lexical-ai-stages.md) | done | Two-stage contracts, prompts and three-token preview |
| [Clarification counts](clarification-counts.md) | done | Reconcile source evidence before counting work |
| [Translation storage contracts](translation-storage-contracts.md) | done | Separate user cache and admin-only source/run history |
| [Claude Code translation comparison](claude-code-translation-comparison.md) | done | Compared authorized Codex alternative with preserved Sonnet API output |
| [Translation model comparison](translation-model-comparison.md) | done | Compare API-structured translations, timing and costs |
| [English vocabulary fallback](english-vocabulary-fallback.md) | done | Inspect English proxy candidates for Spanish vocabulary misses |
| [Clean mapped word inspection](inspector-data-cleanup.md) | done | Compact readable UI, dictionary failure recovery and persistence-boundary verification |
| [Vocabulary evidence integration](vocabulary-evidence-integration.md) | done | Add validated ELELex lemma/POS evidence to shared enrichment and inspector |
| [Documented grammar tag mappings](grammar-tag-audit.md) | done | Audit provider tags, extend Zod grammar and validate deterministic mappings |
| [Kaikki cache reliability](kaikki-cache-reliability.md) | backlog | Retry transient failures and retain independent source lookups across restarts |
| [Sentence and token inspector](sentence-token-inspector.md) | done | Whole-song sentence reading, hover meanings and full token modal |
| [Code and documentation cleanup](code-docs-cleanup.md) | done | Current docs, consistent formatting, canonical paths and repeatable checks; commit/push |
| [Uniform external provider contracts](provider-contracts.md) | done | Official schema sources and consistent raw provider validation |
| [Separate contract schemas](split-contract-schemas.md) | done | One focused schema per file with direct imports and a browsable index |
| [Remove obsolete project remnants](remove-obsolete-project.md) | done | Retire disconnected old code, snapshots and documentation; publish cleanup |
| [Kaikki flow integration](kaikki-flow-integration.md) | done | Adopt dictionary enrichment in shared orchestration and automatic inspector loading |
| [Unified word inspector](unified-word-inspector.md) | done | One searchable list with inline meanings, grammar, occurrences and forms |
| [Kaikki dictionary trial](kaikki-dictionary-trial.md) | done | Inspect dictionary meanings and source evidence before adopting the integration |
| [Morphology contract boundaries](morphology-contract-boundaries.md) | done | Validate tool data, orchestrate morphology and project only lexical candidates |
| [Lemma paradigm expansion](lemma-paradigm-expansion.md) | done | Analyze observed forms first and inspect every discovered lemma’s available forms |
| [Non-AI morphology integration](non-ai-morphology-integration.md) | done | Analyze actual forms with Apertium/UniMorph and inspect candidates |
| [Temporary song inspector](song-inspector.md) | done | Inspect transient preparation results and compare database viewers |
| [Remaining core checks](remaining-core-checks.md) | done | Fix full tests/types and remove unused legacy definitions |
| [Legacy cleanup and unit tests](legacy-cleanup-unit-tests.md) | done | Retire superseded processing and add repeatable offline coverage |
| [Pedro Navajas preparation](pedro-navajas-preparation.md) | done | Verify LRCLIB source preparation and preserve unusual forms before AI |
| [Claude SDK and local usage](claude-usage-tracking.md) | done | Install the direct API client and track usage/cost estimates without retaining content |
| [Non-AI song orchestration](non-ai-orchestrator.md) | done | Separate catalogue/lesson workflows and implement deterministic preparation and reuse while AI integration is deferred |
| [Align backend design contracts](backend-contract-alignment.md) | done | Bring Prisma, validation, activity contracts and diagrams into line with D39–D44 |
| [Clarify backend product rules](backend-product-rules.md) | done | Minimum word readiness, isolated failures and catalogue-to-excerpt preparation |
| [Reconcile product review answers](product-answer-reconciliation.md) | done | Apply confirmed product choices and retain deliberately deferred UI decisions |
| [Core product documentation review](core-product-documentation-review.md) | done | Find product contradictions and concise clarification questions before the refactor |
| [Database atlas worked examples](database-atlas-examples.md) | done | Pair technical charts with concrete records and narrated scenarios |
| [Database design atlas and final review](database-design-atlas.md) | done | Formal database/interaction diagrams and remaining-decision audit |
| [Database model design workshop](database-model-design.md) | done | Diagrams and agreed semantics for Prisma, AI/Zod outputs and frontend contracts |
| [Tool-first classification and enrichment](classification-first-enrichment.md) | backlog | Replace separate AI grammar generation with programmatic analysis and contextual AI for coverage gaps |
| [Free Spanish grammar tools](grammar-tool-investigation.md) | done | Seven candidate investigations, bounded probes and canonicalization/storage recommendations |
| [Orchestrator batching and session reuse](orchestrator-efficiency.md) | done | Offline refactor of batching, orchestration, lookup, and memory reuse; prompts and AI calls unchanged |
| [Remove frontend and API frameworks](remove-frontend.md) | done | Retain processing core, types, data, and tests |
| [Shared AI setup](shared-ai-setup.md) | done | Shared instructions, knowledge, and milestone-based task records |
| [Pause public hosting](pause-public-hosting.md) | done | Inspect Vercel failure and prepare an approved offline development period |

## Working rules

Create a task for agreed substantial work or when explicitly requested. Use the [task template](../templates/task.md). Questions, brainstorming, small edits, and repeated unchanged checks normally need no task or checkpoint. Use stable descriptive filenames; do not move files as their status changes.

| Status | Meaning |
| --- | --- |
| backlog | Captured idea or request; not scheduled or authorized for implementation merely by being listed |
| ready | Scope is agreed and the work can start |
| in-progress | Work started, including a pause with an actionable next step |
| blocked | Progress requires a specific input or dependency; record the condition |
| done | Acceptance criteria met with evidence; does not imply merge or deployment |
| cancelled | Work was intentionally stopped; retain why and useful findings |

Typical flow is backlog → ready → in-progress → done, with blocked work returning to in-progress when unblocked. Reopen a done task only if the same acceptance criteria were not actually met; create a linked follow-up for new scope.

Keep current checkpoint and next step concise. Put meaningful attempts and results in the task, durable facts in the [knowledge base](../knowledge-base/README.md), and code history in Git. Record only summaries of checks; never store secrets, raw command logs, private data, or transcripts. Completed records remain searchable here; archive only when volume justifies it and preserve links.

Select the task by request and branch; do not use a shared global current-task pointer. Multiple sessions must preserve each other's edits. If ownership or the intended task is ambiguous, clarify before modifying it.

For investigations, link to a note in the [research library](../research/README.md) from the task's Research section and link back from the note. Reuse the same research across tasks. Keep the task's next action here and detailed sources and findings in the research note.
