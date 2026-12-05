---
status: done
branch: codex/data-model-design
updated: 2026-12-01
---

# Free Spanish grammar tool investigation

## Outcome and scope

Compare free, preferably no-key/no-generative-token morphology APIs, libraries and datasets; document each candidate like the YouTube/LRCLIB notes. Support the dictionary canonicalization/storage discussion. This is an initial candidate assessment with bounded probes, not production selection, integration or a comprehensive linguistic benchmark.

## Done when

- [x] Separate notes cover access, capabilities, costs/quotas, evidence, licenses/reuse uncertainty and limitations for each investigated candidate.
- [x] Execute bounded feasible checks for form-to-lemma lookup, generation, ambiguity, regional variants and non-verb forms without AI calls or private text disclosure.
- [x] Record the user's canonicalization direction and distinguish the local-storage recommendation from accepted decisions.
- [x] Link evidence, preserve unresolved gaps and verify documentation changes.

## Current checkpoint

Seven candidate notes complete. Executed Apertium API, UniMorph file scan, conjugator 2.1.0 and one Kaikki entry. FreeLing/spaCy are documentation-only alternatives; Verbix requires a key and was not invoked. All executed candidates have bounded coverage evidence, not general accuracy guarantees. Canonicalization before dictionary AI is D05; D03/D06 now accept local grammar and all supported forms when adding a canonical entry. Tool selection remains deferred.

## Attempts and findings

2026-12-01: Apertium recognized ambiguous verbs/nouns, adjective agreement and clitic segmentation but missed two tested voseo forms. UniMorph supplied 1,196,245 records and preserved ambiguity; regional/clitic coverage was incomplete. conjugator generated regular/irregular forms locally, but also an invented verb and unexpected `tener` regional output. Kaikki's `hablar` record contained tagged conjugations including voseo. These findings rule out treating one successful lookup/generation as exhaustive validation.

## Verification

No production dependencies installed, AI calls made, test files created or application source/data changed. Npm archive integrity checked and local generator executed with network denied. UniMorph snapshot hash and summarized measurements recorded in its note. Only generic standalone words sent to the public analyzer. Documentation whitespace and relative links checked; application tests were not run for documentation-only changes.

## Research and knowledge impact

[Comparison](../research/spanish-morphology-tools.md) links all seven dependency notes and exact evidence. [Design workshop](../knowledge-base/database-design.md) records accepted D03/D05/D06; [parent task](database-model-design.md) remains in progress.

## Next step

Continue lexical identity/compound-form design; choose and evaluate the morphology source later before integration. A later integration requires separate scoped work; source selection is not implied by this completed assessment.

## Delivery

Documentation-only on `codex/data-model-design`, included in the user-authorized documentation publication checkpoint. No merge, migration or deployment.
