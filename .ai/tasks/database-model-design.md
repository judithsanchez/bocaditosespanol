---
status: in-progress
branch: codex/data-model-design
updated: 2026-12-02
---

# Database model design workshop

## Outcome and scope

Define the database in small diagrams, clarify product choices with the user, and document agreed semantics before drafting Prisma, AI/Zod and frontend contracts. Revisit older choices where necessary. This is design/documentation work, expanded on 2026-12-02 to concrete Prisma/Zod/frontend schema drafts. No runtime integration, AI provider calls or migrations are authorized. The user explicitly authorized committing and pushing the accumulated design/research documentation on 2026-12-01.

## Done when

- [x] Preserve original local edits with the user-authorized stash and update the main checkout from master.
- [x] Bring the prior database research into this branch and start a canonical proposed-design page.
- [ ] Agree current-iteration dictionary identity, forms, senses and usage. Expressions are recorded as future scope under D10.
- [ ] Agree initial enrichment/readiness/failure behavior and catalogue/transient boundaries. Refresh/revision/feedback workflow optimization is deferred under D18.
- [ ] Record clear mappings between persistence, AI responses and frontend contracts, with open decisions labeled.

## Current checkpoint

Original checkout stashed with untracked files under `Before database model design: local copies of merged refactor and docs` (stash object `61a503273fc40b6961623c05dab5609561fe14ae`). Main checkout fast-forwarded to master `5c5ed6c`, then branch `codex/data-model-design` created. Stash retained; nothing dropped or reapplied. The earlier research worktree is preserved.

D01/D02 accepted: inflected forms share meanings and retain form-specific grammar; senses contain translations without definitions/examples. Updated [database design](../knowledge-base/database-design.md) and added a proposed diagram for multiple grammatical analyses of one form. The user proposed a conjugator/morphology library and canonical infinitive entries, reframing D03. The completed [initial grammar investigation](grammar-tool-investigation.md) now covers seven tools with executed bounded probes for four. D05 accepts programmatic canonicalization before dictionary AI; D03/D06 now accept storing grammar and all supported forms locally whenever a canonical entry is added, with ordinary reads reusing stored mappings. D04 proposes a general entry/form-lookup model with derivation kept separate. No library has been selected; application-owned database persistence is agreed. D07 now accepts the conceptual separation into entries, senses, written forms, analyses and morphology revisions; concrete fields/constraints remain open. The saved expression component diagram is retained as future scope under accepted D10. D09 excludes asking AI for per-word expressions; acquisition and D08 matching details are deferred. The saved meaning-level diagram proposes translations, coherent geographic/register usage claims and English comparisons attached to senses. D11 accepts geographic scope for both countries and broader regions, with unspecified geography distinct from universal usage. Working PostgreSQL/Prisma direction is documented without creating a schema.

D15/D16 record the user-approved tool-first architecture and nonpersistent sentence translations. [Implementation backlog](classification-first-enrichment.md) records accepted tool-first enum classification, contextual AI for missing/ambiguous analyses, programmatic forms and retirement of the separate AI grammar pass after coverage checks. Routing is accepted; detailed payload/schema/tool choices remain open; no prompt/provider/runtime edits are authorized by this documentation request.

## Next step

D36 completes the song-product decisions: automatic vocabulary selection with optional owner adjustments, no mandatory review gate. Publish all accumulated documentation/diagrams and isolated song drafts as requested, then finish concrete Prisma, Zod and frontend schema definitions. Replace dictionary placeholders, specify lexical identity/grammar/usage/comparisons and source evidence, preserve owner include/exclude choices, and validate the combined design without changing runtime prompts/providers or applying migrations.

D12/D19/D20/D22/D23/D24/D25/D26 and D27–D36 govern the agreed dictionary and song behavior. Morphology-provider selection, detector accuracy, runtime integration and the separate browser excerpt-cache policy remain explicitly outside schema completion. D10/D18 keep expression extraction and advanced refresh/revision workflows deferred. Technical defaults can be chosen and documented without more product questions unless a real conflict emerges.

## Verification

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

The user requested a publication checkpoint on 2026-12-02 covering the accepted 69 topics, word/sense links and automatic vocabulary selection with optional adjustments. All accumulated documentation and diagrams, including the isolated song draft, are included before concrete dictionary/schema completion. Git verification records publication separately from application integration.

`fbbe26b` was pushed to `origin/codex/data-model-design` and remote HEAD matched. It includes all 15 workshop diagrams present at that checkpoint. Subsequent concrete-song drafts add a saved relationship diagram and remain local for review; they are not part of that published commit.

The prior checkpoint was pushed as `f9ca382`. On 2026-12-02 the user requested a new documentation/diagram publication including D23–D27, then concrete schema drafting starting with the expanded song model. Git commit/remote verification establish publication separately from implementation.

On 2026-12-02 the user accepted the latest explanation and requested committing/pushing all accumulated documentation and diagrams. This checkpoint includes D18–D22, pronominal/accent research, future song-discovery diagrams and the explicitly unaccepted next-discussion proposal. All workshop diagrams remain Markdown Mermaid source. Commit/push completion is verified through Git after creating this checkpoint; design remains in progress.

Initial design/research checkpoint committed and pushed as `a6d5f46` on `codex/data-model-design`. Design remains in progress. The user requested all workshop graphs be saved and committed when the workshop is done; all subsequent Mermaid diagrams and decisions, including the labeled next revision-lifecycle proposal, are now included in the requested publication checkpoint. The design page indexes every saved diagram. Git history/remote verification provide delivery evidence without embedding this commit's own hash in its contents. Previous orchestrator MR #17 is merged; this design is not implemented or deployed.
