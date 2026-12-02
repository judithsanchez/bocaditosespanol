---
status: done
branch: codex/data-model-design
updated: 2026-12-02
---

# Database model design workshop

## Outcome and scope

Define the database in small diagrams, clarify product choices with the user, and document agreed semantics before drafting Prisma, AI/Zod and frontend contracts. Revisit older choices where necessary. This is design/documentation work, expanded on 2026-12-02 to concrete Prisma/Zod/frontend schema drafts. No runtime integration, AI provider calls or migrations are authorized. The user explicitly authorized committing and pushing the accumulated design/research documentation on 2026-12-01.

## Done when

- [x] Preserve original local edits with the user-authorized stash and update the main checkout from master.
- [x] Bring the prior database research into this branch and start a canonical proposed-design page.
- [x] Agree current-iteration dictionary identity, forms, senses and usage. Expressions are recorded as future scope under D10.
- [x] Agree initial enrichment/readiness/failure behavior and catalogue/transient boundaries. Refresh/revision/feedback workflow optimization is deferred under D18.
- [x] Record clear mappings between persistence, AI responses and frontend contracts, with open decisions labeled.

## Current checkpoint

Design acceptance criteria are met on 2026-12-02. D01–D36 are recorded, all diagrams remain saved, and [concrete dictionary/song schemas](../knowledge-base/concrete-data-schema.md) replace the earlier dictionary placeholders. Strict source-free write schemas, proposed operation outputs and explicit frontend projections are defined. The current model preserves all agreed enrichment responsibilities, local supported forms, accent-sensitive identities, multiple analyses, meaning-level usage/comparisons, optional supported song meanings and durable owner selection overrides.

`388141e` was pushed to `origin/codex/data-model-design`, including all accumulated decisions, sixteen diagrams and the initial song draft; remote HEAD matched. The following schema-completion checkpoint adds the full dictionary model, temporary activity contracts, two saved diagrams and validation evidence. Publication is separate from runtime integration, merge and deployment.

Original edits remain in the authorized stash `61a503273fc40b6961623c05dab5609561fe14ae`; nothing was dropped or reapplied. The branch started from master `5c5ed6c`. No runtime prompts, providers, dependencies, existing data or migrations changed.

## Next step

The design workshop is complete to its agreed scope. Use [tool-first classification and enrichment](classification-first-enrichment.md) for future implementation planning. Select/verify the morphology provider, evaluate detector and segmentation coverage, bind adapters to these contracts, add database CHECK/transaction enforcement and plan a reviewed migration before integration. These are implementation tasks, not unanswered song-product decisions. D10/D18 keep expressions and advanced refresh/revision/feedback workflows deferred.

## Verification

2026-12-02 combined-schema completion: strict isolated TypeScript compilation passed on Node 20.19.0 / Zod 3.24.2. Forty-two inline checks passed: accent identity, coherent feature states, ownership/coverage, source-field rejection, accepted-only variants, owner-selection precedence, rates and hidden unresolved grammar, activity request/occurrence coverage and all 17 Prisma/Zod persistent-enum snapshots. Six additional checks passed after supporting spelling variants of productive formations: exclusive target choice, target acceptance and both response projections. No test files/frameworks were added.

Prisma CLI 7.10.1 formatting and validation passed using a temporary npm-exec cache, with no project dependency change or database contact. An initial P1012 failure exposed two implicit many-to-many evidence relations to composite-primary-key models; internal UUID IDs plus retained composite unique constraints fixed them. A transitive package emitted a Node >=22 engine warning despite successful CLI execution on 20.19.0; integration must verify its own pinned dependency set. Full application tests were not rerun for isolated design artifacts. Documentation links/fences and whitespace were checked; no AI or application-data operations ran.

Earlier checks below are historical and their then-open placeholder/CLI gaps are superseded by this checkpoint.

2026-12-02 topic-catalogue expansion: focused TypeScript compilation passed with Node 20.19.0. Twenty-four inline checks passed for 12 families/69 unique topics, metadata completeness, exact topic-set version, enum parity, complete/duplicate/missing counts, hidden unresolved grammar, rate calculation, zero denominator and forbidden payload fields. No command-specific code is included. These are schema checks, not linguistic-recognition tests; Prisma CLI/database validation and analyzer integration remain unperformed.

2026-12-02 concrete song draft: focused TypeScript compilation passed under Node 20.19.0; 20 inline checks passed using installed Zod 3.24.2, including unknown-field rejection, unresolved-profile hiding, zero/absent distinction, coverage/count constraints and Prisma/Zod enum parity. No test files/frameworks were created. Prisma CLI/database validation was not run because Prisma is not installed; reference dictionary models remain stubs. Existing application suites were not rerun for isolated design artifacts. No AI/network processing or application data writes were made.

Git confirms the new branch starts at current master. Documentation links and whitespace checked. No application tests are needed for these documentation-only edits; no AI calls or application-data writes were made. External morphology probes used generic standalone words and temporary research files only.

## Research

[Challenging Spanish grammar shortlist](../research/spanish-grammar-topic-shortlist.md) uses the Instituto Cervantes B1–B2/C1–C2 inventories. It distinguishes curriculum content from a universal difficulty ranking and leaves topic selection/detector coverage open.

[Pronominal forms and accents](../research/pronominal-forms-and-accents.md) records RAE/ASALE evidence for `se`/`sé` and reflexive versus pronominal uses. No new provider probe or contextual accuracy claim accompanies it.

[Relational versus document storage](../research/database-model-choice.md) and [Spanish morphology tools](../research/spanish-morphology-tools.md). Seven per-tool notes distinguish executed API/dataset/library probes from documentation-only candidates. No production integration or dependency installation occurred.

[Spelling variants](../research/spelling-variants.md) records the terminology and evidence limits for proposed D12. The exact `saoko` mapping and a resolver remain unverified; the diagram is a proposal, not an imported dictionary record.

The investigation now covers /d/ loss and appreciative derivation. The user explicitly accepted [contextual word processing](../knowledge-base/decisions/contextual-word-processing.md) as the standard process, D13. This refines canonicalization inputs without changing prompts or calling AI; original context and contextual interpretations remain within the existing activity retention boundary.

[Participles and compound tenses](../research/participles-compound-tenses.md) supports proposed D14 and its saved diagram. Source inspection found no proposed grammatical-group contract in the token types; no grouping runtime was exercised. D24 now defers that group-output proposal; the diagram is retained for future/internal counting considerations, not a current contract requirement.

## Knowledge impact

[Database design workshop](../knowledge-base/database-design.md) separates proposed semantics from current code and retains the latest accepted excerpt-storage boundary.

## Delivery

The user requested publication checkpoints on 2026-12-02 covering the accepted 69 topics, word/sense links and automatic vocabulary selection with optional adjustments. All accumulated documentation and diagrams, including the isolated song draft, are included before concrete dictionary/schema completion. Git verification records publication separately from application integration.

`fbbe26b` was pushed to `origin/codex/data-model-design` and remote HEAD matched. It includes all 15 workshop diagrams present at that checkpoint. Subsequent concrete-song drafts added a sixteenth saved diagram and were published in `388141e`.

The prior checkpoint was pushed as `f9ca382`. On 2026-12-02 the user requested a new documentation/diagram publication including D23–D27, then concrete schema drafting starting with the expanded song model. Git commit/remote verification establish publication separately from implementation.

On 2026-12-02 the user accepted the latest explanation and requested committing/pushing all accumulated documentation and diagrams. This checkpoint includes D18–D22, pronominal/accent research, future song-discovery diagrams and the explicitly unaccepted next-discussion proposal. All workshop diagrams remain Markdown Mermaid source. Commit/push completion is verified through Git after creating this checkpoint; design remains in progress.

Initial design/research checkpoint committed and pushed as `a6d5f46` on `codex/data-model-design`. Design remains in progress. The user requested all workshop graphs be saved and committed when the workshop is done; all subsequent Mermaid diagrams and decisions, including the labeled next revision-lifecycle proposal, are now included in the requested publication checkpoint. The design page indexes every saved diagram. Git history/remote verification provide delivery evidence without embedding this commit's own hash in its contents. Previous orchestrator MR #17 is merged; this design is not implemented or deployed.
