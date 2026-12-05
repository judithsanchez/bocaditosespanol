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

Implemented: strict Zod/inferred types, prompts, native structured-output request builders, semantic output validation, bounded callback orchestrator and three-token preview. Not implemented: production DB writer, accepted-sense projection, durable review completion, automatic inspector integration or production acceptance. The round-1 comparison runner supports direct API and headless Codex; live results are tracked in the comparison task.

See [contracts](../../lib/contracts/lexical-ai/README.md), [orchestrator](../../lib/pipelines/lexical-ai/README.md), [preview](../../tools/lexical-ai/README.md) and [task](../tasks/lexical-ai-stages.md).

## Identity routing correction — 2026-12-05

Reconciliation preserves ordered mapped compound readings (including contractions and attached-pronoun analyses) separately from whole-form lexical candidates. Identity recovery accepts that structure as recognized; lexical review deduplicates its component lemmas. Component grammar/meanings remain associated without assigning a component's meaning to the entire token. Dictionary seeding includes component lemmas even when no paradigm is available.

The selected song's inspector annotations now exclude both later English passages as well as the opening count-in. This is reviewed occurrence routing for this record, not general language detection or a global spelling blacklist. Foreign text remains visible in source. New songs still need reviewed foreign-language annotations.

## Recovery followup preview — verified 2026-12-05

The [followup harness](../../tools/lexical-ai/FOLLOWUP.md) consumes the selected Sonnet round-1 output, reruns ordinary providers on proposed standard forms/lemmas, and compares before/after evidence. Proper names remain separate from common-word senses. Other standalone readings are retained without assigning them to the original occurrence.

Lexical review v2 separates targeted required-meaning gaps from broad optional enrichment. Inputs include measured ELELex totals and explicitly labeled EFLLex proxies; output estimates remain separate from measurements. Dictionary-only lexical senses are included; inflection references alone are not new senses. Review target IDs are unique across the combined song/recovery set.

Executed: 18 recovered forms, 19 lookup strings, two targeted gaps reviewed with local Codex fallback in 15.9 seconds. Both returned validated proposals; no new lookup targets were requested. Two source failures remain retry work. Prepared, not executed: 393 ordinary lemma/POS identities in 20 broad-review batches. Counts are snapshot-specific. No accepted dictionary writes or durable review completion occurred.

Owner review (2026-12-05): leave Avelino and Pedro as proper names and mmm as a nonlexical vocalization. Lack of an ordinary dictionary meaning alone is not a reason to retry these accepted classifications. This records review intent; no production acceptance writer exists yet.

## Current automatic path — verified 2026-12-05

Owner decision: no broad enrichment or AI frequency estimation. Missing measured frequency is acceptable. The v3 lexical prompt fills essential missing meanings only; identity recovery remains contextual and separate. The [automatic coordinator](../../lib/pipelines/token-run/README.md) replaces manual chaining for new songs, with bounded source retries, validated per-item AI reuse and final reconciliation. Prior experiment counts and broad-review proposals are historical. [Verification](../tasks/token-run-coordinator.md) records two genuinely unresolved truncations rather than claiming exhaustive correctness.

## Token model default — owner decision 2026-12-05

The automatic local token runner uses Codex `gpt-6.2-astra` with low effort for both identity recovery and essential lexical gaps. Earlier Sonnet preference and Sol fallback descriptions are historical for this runner. Existing validated responses remain reusable across models; changing the default does not erase completed work. Astra recovered the two remaining truncations, then ordinary sources supplied meanings without another AI call. Final local report: 252 ready, 8 names, 3 vocalizations, zero review/retry. This is coverage readiness, not a guarantee of exhaustive meanings or contextual correctness.
