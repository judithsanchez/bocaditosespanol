# Two-stage lexical AI enrichment

Decision and scaffold verified 2026-12-05.

Round-1 identity recovery is admin-only preprocessing; learners never trigger it. Prefer Sonnet 5.5 through an available local tool, otherwise another configured local AI tool; see [model/execution selection](identity-model-selection.md). Selection and admin access enforcement remain implementation work.

Owner requested two independent token AI stages, separate from song translation:
- Identity recovery for forms non-AI tools cannot identify, including proper names and colloquial spellings.
- Ordinary provider enrichment of proposed forms and lemmas.
- Lexical review of new/incomplete lemma/POS identities for useful missing meanings, usage/register/region and learner/commonness estimates.
- At most one final provider pass for newly discovered identities.

Round 1 now receives original containing sentences and target occurrence spans (identity-recovery-v2). It proposes reusable identities and separately maps each occurrence to candidates or unresolved/nonlexical outcomes. Round 2 remains context-free lexical enrichment. Neither receives conjugation tables. This refines the earlier context decision: context is required for identity recovery, not reusable lemma review. Existing translation/storage boundaries remain unchanged.

Reusable lexical facts and proposed variant links need reconciliation/acceptance before persistence. Proper-name proposals use NOUN plus explicit name kind. AI estimates are not measured corpus frequency. Do not assume tools or AI exhaustively enumerate meanings.

Implemented: strict Zod/inferred types, prompts, native structured-output request builders, semantic output validation, bounded callback orchestrator and three-token preview. Not implemented: production DB writer, accepted-sense projection, durable review completion, headless adapter for this harness, automatic inspector integration or production acceptance. The round-1 comparison runner supports direct API and headless Codex; live results are tracked in the comparison task.

See [contracts](../../lib/contracts/lexical-ai/README.md), [orchestrator](../../lib/pipelines/lexical-ai/README.md), [preview](../../tools/lexical-ai/README.md) and [task](../tasks/lexical-ai-stages.md).

## Identity routing correction — 2026-12-05

Reconciliation preserves ordered mapped compound readings (including contractions and attached-pronoun analyses) separately from whole-form lexical candidates. Identity recovery accepts that structure as recognized; lexical review deduplicates its component lemmas. Component grammar/meanings remain associated without assigning a component's meaning to the entire token. Dictionary seeding includes component lemmas even when no paradigm is available.

The selected song's inspector annotations now exclude both later English passages as well as the opening count-in. This is reviewed occurrence routing for this record, not general language detection or a global spelling blacklist. Foreign text remains visible in source. New songs still need reviewed foreign-language annotations.
