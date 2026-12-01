---
status: in-progress
branch: codex/data-model-design
updated: 2026-12-01
---

# Database model design workshop

## Outcome and scope

Define the database in small diagrams, clarify product choices with the user, and document agreed semantics before drafting Prisma, AI/Zod and frontend contracts. Revisit older choices where necessary. This is design/documentation work; no runtime implementation, AI provider calls or migrations are authorized. The user explicitly authorized committing and pushing the accumulated design/research documentation on 2026-12-01.

## Done when

- [x] Preserve original local edits with the user-authorized stash and update the main checkout from master.
- [x] Bring the prior database research into this branch and start a canonical proposed-design page.
- [ ] Agree dictionary identity, forms, senses, expressions and usage.
- [ ] Agree enrichment/revision/feedback behavior and catalogue/transient boundaries.
- [ ] Record clear mappings between persistence, AI responses and frontend contracts, with open decisions labeled.

## Current checkpoint

Original checkout stashed with untracked files under `Before database model design: local copies of merged refactor and docs` (stash object `61a503273fc40b6961623c05dab5609561fe14ae`). Main checkout fast-forwarded to master `5c5ed6c`, then branch `codex/data-model-design` created. Stash retained; nothing dropped or reapplied. The earlier research worktree is preserved.

D01/D02 accepted: inflected forms share meanings and retain form-specific grammar; senses contain translations without definitions/examples. Updated [database design](../knowledge-base/database-design.md) and added a proposed diagram for multiple grammatical analyses of one form. The user proposed a conjugator/morphology library and canonical infinitive entries, reframing D03. The completed [initial grammar investigation](grammar-tool-investigation.md) now covers seven tools with executed bounded probes for four. D05 accepts programmatic canonicalization before dictionary AI; D03/D06 now accept storing grammar and all supported forms locally whenever a canonical entry is added, with ordinary reads reusing stored mappings. D04 proposes a general entry/form-lookup model with derivation kept separate. No library has been selected; application-owned database persistence is agreed. A proposed relational diagram now separates entries, senses, written forms, analyses and morphology revisions. Working PostgreSQL/Prisma direction is documented without creating a schema.

## Next step

Discuss canonical identity (D04), including pronominal/derived entries and compound-form representation, before expression/component identity and meaning-level usage. Tool selection is deliberately deferred. Keep remaining entry uniqueness and sense-revision semantics open; do not treat proposed diagrams as a finalized schema.

## Verification

Git confirms the new branch starts at current master. Documentation links and whitespace checked. No application tests are needed for these documentation-only edits; no AI calls or application-data writes were made. External morphology probes used generic standalone words and temporary research files only.

## Research

[Relational versus document storage](../research/database-model-choice.md) and [Spanish morphology tools](../research/spanish-morphology-tools.md). Seven per-tool notes distinguish executed API/dataset/library probes from documentation-only candidates. No production integration or dependency installation occurred.

## Knowledge impact

[Database design workshop](../knowledge-base/database-design.md) separates proposed semantics from current code and retains the latest accepted excerpt-storage boundary.

## Delivery

Design remains in progress. This documentation checkpoint is authorized for commit and push on `codex/data-model-design`; actual delivery is verified against Git after publication. Previous orchestrator MR #17 is merged; this design is not implemented or deployed.
