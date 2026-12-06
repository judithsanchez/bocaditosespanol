# Project knowledge base

Use this folder for durable project facts, decisions, constraints, and focused troubleshooting notes shared by all AI tools. Behavioral rules belong in `.ai/AGENTS.md`; reusable procedures belong in `.ai/skills/`.

## Sources and current context

- [Core product intent](product-intent.md): current learner experience, accepted review answers and deliberately deferred UI/curriculum choices.
- [Song catalogue and activity frontend](../../frontend/README.md): local admin TypeScript/CSS UI, canonical API contracts and live database reads; optional saved-video embed centers with reading content (2026-12-06).
- [Website design principles](design-principles.md): phone-first, tap-based, Quiet editorial direction, original artwork and viewport-fitting game screens. [Official UI baseline and tokens](../../docs/design/ui/README.md), with preserved approved mockups (2026-12-05).
- [Core product review](product-review.md): original questions and owner answers, with reconciliation status.
- [Database design workshop](database-design.md): proposed diagrams, open questions and agreed decisions for the future Prisma model; not implemented.
- [Database design atlas](../../docs/design/database/README.md): canonical ER and interaction diagrams, storage boundaries and final proposal review.
- [Database read API](../../lib/api/README.md): local learner/admin read endpoints, paginated resources, saved activity retrieval, typed client and OpenAPI (verified 2026-12-05).
- [Local database runtime](../../lib/database/README.md): PostgreSQL setup, Prisma models, strict import contracts, accepted dictionary reuse and song-independent ordered component groups (verified 2026-12-06).
- [Concrete data schema](concrete-data-schema.md): dictionary/song Prisma design, runtime Zod contracts, validated morphology projection and persistence boundaries.
- [Concrete song schema draft](song-schema.md): artist credits, grammar aggregates, selected vocabulary links and isolated Prisma/Zod/frontend drafts; not integrated.
- [Song grammar tracking catalogue](song-grammar-topics.md): twelve accepted families, 69 accepted tracking topics and counting rules; recognition unimplemented.
- [Word mapping review decisions](word-mapping-decisions.md): accepted canonical-word, sense, definition and grammar rules; implementation status kept explicit.
- [Word-level estimates](word-level-estimates.md): ELELex Spanish evidence integrated; typed AI commonness/learner-level enums, English proxies and calibration remain pending.
- [Dictionary evolution](dictionary-evolution.md): initial enrichment, owner comments, expressions, regional meanings, song references, and relationship analysis.
- [Separate translation workflows](decisions/translation-workflows.md): user API/browser cache and admin headless/full-lyrics database history; accepted 2026-12-05, implementation pending.
- [Local AI admin previews](local-ai-preview.md): accepted local CLI review path, working commands, and pending panel integration.
- [Identity recovery model selection](identity-model-selection.md): owner-selected Sonnet 5.5; admin-only preprocessing with preferred local execution and configured local fallback.
- [Translation model selection](translation-model-selection.md): Sonnet 5.5 preferred after owner review; Haiku full-song refusal and single-run timing/cost evidence.
- [Learning insights](learning-insights.md): meaningful units, contextual translations, mixed-level explanations, and intended AI context.

- [Hosting](hosting.md): production paused and automatic Git deployments disconnected on 2026-11-30, with recovery guidance.

- [External provider contracts](../../lib/contracts/providers/README.md): raw validation and upstream contract sources for the active integrations, verified 2026-12-04.
- [Contract file index](../../lib/contracts/README.md): focused Zod schemas and colocated inferred types, verified 2026-12-04.
- [Architecture](architecture.md): code responsibilities and read/write flows.
- [Content orchestrator](orchestrator.md): current non-AI catalogue/lesson flow, adopted lexical enrichment and pending contextual AI integration.
- [Data relationships](data-model.md): content, sentences, words, senses, and confirmed vocabulary and language scope.
- [Storage and data lifecycle](storage.md): memory-only processing, future persistence and retention boundaries.
- [LRCLIB](dependencies/lrclib.md): lyric API endpoints, access, rate limits, and prototype limitations.
- [Claude SDK and local accounting](../../lib/ai/README.md): installed direct client, content-free local ledger and estimate limits; verified offline on 2026-12-02, song integration pending.
- [YouTube](dependencies/youtube.md): embedded player API, playback controls, and synchronization limitations.
- [Non-AI morphology runtime](../../lib/linguistics/README.md): Apertium-first discovery, UniMorph lemma/POS expansion and reverse fallback in the inspector, verified 2026-12-04; proposals only, no contextual selection or dictionary publishing.
- Grammar sources (Apertium/UniMorph integrated for development; Kaikki adopted in automatic non-AI enrichment; other candidates investigated only): [Apertium](dependencies/apertium.md), [UniMorph](dependencies/unimorph.md), [conjugator](dependencies/conjugator.md), [Kaikki/Wiktionary](dependencies/kaikki.md), [FreeLing](dependencies/freeling.md), [spaCy](dependencies/spacy.md), [Verbix](dependencies/verbix.md). See the [comparison and executed probes](../research/spanish-morphology-tools.md).
- [Features](features.md): behavior present in source and practical limitations.
- [Development](development.md): setup prerequisites, repeatable formatting/structural checks, current no-tests policy and validation commands.
- [Temporary song inspector](../../tools/song-inspector/README.md): whole-song sentence reading with hover meanings and full token modals, plus a searchable transient word list; verified 2026-12-04.
- [Lyric retention decision](decisions/lyric-retention.md): owner-selected excerpts and browser-local cache eligibility, song-linked vocabulary data, and no learner progress saving.
- [Contextual word-processing decision](decisions/contextual-word-processing.md): original word, containing sentence and target occurrence are standard analysis inputs; only independent lexical facts enter persistent dictionary storage.
- [Tool-first classification and enrichment](decisions/classification-first-enrichment.md): planned replacement of the separate AI grammar pass, programmatic classification with contextual AI for gaps, and nonpersistent sentence translations.
- [Shared project memory decision](decisions/shared-project-memory.md): why knowledge and tasks are separate, and when to update them.
- [Task board](../tasks/README.md): current work and resumption checkpoints; these are not statements of shipped behavior.
- [Research library](../research/README.md): sourced investigations and options; consult these before repeating research, and verify changeable claims before reuse.

Index reviewed on 2026-12-04. The [obsolete-project cleanup](../tasks/remove-obsolete-project.md) removed the old memory bank, disconnected Gemini/JSON stack and saved test snapshots. Current product decisions and the refactor's Prisma/design atlas remain authoritative; Git history preserves retired implementation evidence.

| Source | Use | Evidence status |
| --- | --- | --- |
| [Project README](../../README.md) | Scope, setup and validation | Current backend and inspector |
| [Package configuration](../../package.json) and [Node version](../../.nvmrc) | Dependencies and commands | Current checkout is authoritative |
| [Environment example](../../.env.example) | Private Claude key configuration | Inspector performs no AI calls |
| [Shared AI setup](../README.md) | Canonical layout, discovery and maintenance | Symlinked instructions and skills; client loading is a separate check |

## Writing a note

Use a descriptive Markdown filename and add it to this index. Keep notes focused on information that changes future decisions. Include:

- The fact or decision, its scope, and why it matters.
- Relative links to supporting code or documentation.
- A verification date and whether the evidence was inspected, executed, historical, or still unverified.
- Known limitations and superseded decisions where relevant.

Update an existing note when it covers the same subject. Do not store credentials, private data, transcripts, or raw tool logs. Notes are context, not permission to access systems or perform actions.

- [Context-free lexical AI workflow](lexical-ai-workflow.md): two-stage scaffold and remaining production integration.

- [Whole-song workflow audit](workflow-audit.md): verified coverage limitations, discarded reference evidence and blockers to unattended processing (2026-12-05).
