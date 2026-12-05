# Local AI previews for admin review

Recorded 2026-12-05. Owner-approved direction, backed by the [headless comparison](../tasks/claude-code-translation-comparison.md). This is a development/review path, not a deployed admin feature.

## Decision

The owner may trigger translation previews using an installed, authenticated local AI CLI. This allows inspecting contextual/literal translations in the learner-style song view before adopting prompts or providers. Direct API execution remains a separate path; [Sonnet remains the preferred API model](translation-model-selection.md).

“Local” means the CLI runs on the owner's computer. Inference still sends the selected text to the provider's cloud and consumes that account's allowance or credits. It does not mean offline inference or free/unlimited usage.

## Intended panel flow — not implemented

1. Select song/sentences and the translation step after non-AI preparation.
2. Select execution route, model and effort. Show the destination/account billing basis and scope before Run.
3. A local server invokes the installed CLI with validated inputs and an enforced output schema. The browser does not execute shell commands or hold credentials. A hosted admin panel would need an explicitly paired local companion; it cannot simply invoke the laptop CLI.
4. Validate schema, sentence IDs/order and completeness. Display contextual/literal results alongside the song, with review flags, elapsed time and available usage metrics.
5. Let the admin flag issues and explicitly rerun selected work. Persist each admin run separately with its source lyrics and contextual/literal translations under the [current retention decision](decisions/translation-workflows.md); no automatic retry or provider substitution.
6. Admin persistence does not publish translations to users or update dictionary facts. Admin records must remain inaccessible to user endpoints and caches. Database persistence and access enforcement are still unimplemented.

The future local runner must bind to loopback, restrict browser origins, expose allowlisted operations rather than arbitrary commands, and keep CLI tools/customizations disabled where supported. This bridge, run button, targeted retry controls and provider-neutral runner interface remain to be built.

## Verified now

- Disposable comparison tools exist outside the song orchestrator; [run instructions](../../tools/translation-comparison/README.md).
- Codex with ChatGPT login, `gpt-6.1-sol`, low effort and `--output-schema` returned all 76 translations, validated with the shared Zod schema, in 73.010 seconds.
- The original Sonnet API result took 31.504 seconds. Codex reported token usage but no dollar charge. Different agent envelopes and effort levels prevent a model-only benchmark.
- Claude Code supports headless JSON schema in its installed help, but no authenticated Claude Code translation was executed. It remains an unverified alternative, not an automatic fallback.
- Lyrics/results remain in process memory. Stopping loses them. No browser storage or permanent database writes are added by this path.

## Shared contract and provenance

Reuse [translation schemas](../../lib/contracts/translation/README.md) and the [versioned prompt](../../lib/ai/translation/prompt.ts). Provider execution details must not produce competing application translation shapes. Record route, model, effort, prompt/schema version, duration, validation/completeness status and available usage separately from linguistic output. Unknown cost stays unknown; subscription usage must not reduce the Anthropic API credit ledger.

Codex's current experiment receives the translation instructions as user input under its agent instructions. The direct API uses them as its system prompt. Record that distinction when comparing results. Schema enforcement guarantees shape, not correctness; admin review remains necessary.

## Admin identity preprocessing preference — 2026-12-05

[Round-1 identity recovery](identity-model-selection.md) also uses the local headless route: prefer Sonnet 5.5 when available, otherwise another configured compatible local AI tool. This is admin-only preprocessing, never learner-triggered. This fallback preference applies to identity recovery; it does not replace the separate translation policy above. Codex round-1 execution is verified, local Sonnet execution and automatic selection are not.
