# Translation model comparison

Status: done. Created 2026-12-05.

Owner authorized one same-prompt comparison across Haiku/Sonnet/Opus 5.5. All 76 prepared sentences of the selected Pedro Navajas source; API-native JSON-schema outputs, same medium effort and token cap. Parallel requests, no automatic retries. Show side-by-side translations, flags and full-request timing/token-based cost. Lyrics/translations memory only; content-free usage ledger retained. No tests, commit or push.

Key found in the project .env under CLAUDE_CODE; authenticated model listing verified all three requested IDs. The credential is never printed or copied to code. The direct client receives it privately. No Claude Code agent used.

Official references: [Structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs), [pricing](https://platform.claude.com/docs/en/about-claude/pricing), verified 2026-12-05.

Implementation uses installed SDK zodOutputFormat and output_config.format, with Zod 4 imports from the existing Zod package because the official helper requires them. Local output validation additionally enforces stop reason, exact sentence coverage/order and null-with-flag rules. Inspector is a separate loopback memory-only comparison artifact on port 4320.

## Results — 2026-12-05

All three requests returned schema-valid ordered outputs covering 76 sentence IDs. Haiku returned null translations with copyright-refusal explanations for every sentence; this is not successful translation. Sonnet and Opus supplied translations. No retries or alternate prompts attempted. Haiku 26.900s, estimated $0.0047285; Sonnet 31.504s, $0.070530; Opus 52.908s, $0.146160. Total $0.2214185. These are single parallel-request timings, not a general speed/quality ranking.

Browser verified side-by-side responses and actual token/cost metadata. Typecheck (including the comparison tool), formatting, structural and diff checks passed. No tests ran. Results remain in the live localhost:4320 process; source/translation content is not saved. Do not restart it unnecessarily, as startup makes paid calls. HTML artifact code and prompt/schema files are reviewable. No commit/push.

Finding: nullable translation + review flags allows refusals to fit the output schema. The next schema design should distinguish provider refusal/unavailable output from linguistic uncertainty; do not interpret INCOMPLETE_TEXT from this response as a proven source defect. A successful schema check does not establish task success.

## Owner review — 2026-12-05

Owner considers Sonnet output excellent and prefers its speed; Haiku is unsuitable for this workflow for now. Saved the scoped preference, observed metrics and accuracy limits in [translation model selection](../knowledge-base/translation-model-selection.md). No additional calls or runtime model change.
