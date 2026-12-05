# Claude requests and local accounting

Current implementation, verified offline on 2026-12-04. The direct Messages SDK and content-free accounting are implemented. The song orchestrator still needs its prompts and provider adapter connected.

## Commands

Use Node 20.19.0 and npm from the repository root:

```sh
npm run ai:stats
npm run ai:stats -- --json
npm run ai:balance -- <current-Console-credit-in-USD>
```

The report commands do not construct a provider or read an API key. They compile the accounting module into `logs/claude/.build`. Events and manually reported credit snapshots append to `logs/claude/usage.jsonl`; the whole `logs` directory is Git-ignored. Never force-add it. There is no automatic rotation, upload or deletion. Preserve the ledger for comparisons; removing it loses local history.

## Request boundary

Import `TrackedClaudeClient` from `./TrackedClaudeClient`. Supply the API key privately through `ANTHROPIC_API_KEY` in the host process environment; this library does not load `.env` itself. No key was configured during setup.

Call `request(params, metadata, validate, {signal})` with ordinary non-streaming Messages parameters. Metadata contains a random UUID `runId`, operation (`catalogue`, `dictionary`, `lesson` or `diagnostic`), positive attempt number, item count and a stable prompt-version label. Never put song titles, words or source content in metadata labels. Pass a validator that parses the structured output and applies the operation's Zod schema and cross-reference checks. Only a validated value is returned.

The host chooses the model, prompts, output limits and retry policy. Hidden SDK retries are disabled; each explicit retry must pass through this boundary and increment `attempt`. A response is accounted for before validation, so rejected output still costs money. Failure to write the start event prevents the request. A log failure after sending may occur after billing: do not blindly retry it. SDK logging and OpenTelemetry are disabled; callers must also avoid logging request/response payloads.

The existing song coordinator is not automatically instrumented. Reuse its in-memory `READY` results before calling Claude; the future host can call `UsageLedger.reuse()` to record reuse without saving content. No excerpts, translations, prompts, raw responses, raw exceptions, credentials or source hashes enter this ledger.

## Reading the report

- Counts: attempts, responses, failures, pending requests, retries, validation failures, accepted outputs and reuse events.
- Tokens: uncached input, output, cache reads and cache writes.
- Comparisons: operation, model and prompt version, with latency and estimated cost per accepted output (one validated response, potentially a batch).
- Credit: latest user-reported snapshot minus known subsequent project spending. This is an estimate, not live account billing or a hard spending cap.

Other keys/projects, Console activity, purchases and credit expiration are outside the ledger. Unknown pricing, tool-bearing requests, missing usage, timeouts, incomplete records and damaged logs never become zero-cost requests. Uncertain charges after or across a balance snapshot make remaining credit unknown. A fresh Console snapshot can reconcile earlier completed uncertain requests; unresolved requests and corrupt history still need investigation.

`usage.ts` stores an explicit dated rate card for standard direct requests. Supported cache TTL splits and US inference adjustments are included. Unsupported models, tiers, geographies and extra service charges remain unknown. Recheck rates before changing models; keep historic event estimates unchanged and record the new price version for new requests. Caching is measured when used, not enabled automatically.

## Dependencies and verification

The exact SDK version and development tools are pinned in [package.json](../../package.json) and `package-lock.json`. The `standardwebhooks` override remains 1.3.0; its original rationale and dated audit findings are in the [setup task](../../.ai/tasks/claude-usage-tracking.md). Webhooks are not used.

Run `npm test -- --runInBand lib/ai` for repeatable usage projection, pricing, ledger integrity, credit-estimation and tracked-client checks. Request tests replace only the SDK transport and use synthetic responses and temporary ledgers. A CLI regression test copies source into a fresh temporary workspace and compiles/runs the real stats command with an empty ledger. No test calls Claude or reads the user's ledger. Full validation commands/results live in the [project README](../../README.md#validation). Live billing accuracy and linguistic output quality remain unverified.

## Provider contracts — 2026-12-04

[Anthropic contracts](../contracts/providers/anthropic/README.md) expose official pinned SDK request/response types and Zod projections for the consumed response envelope, cache metadata and usage counters. The tracked client validates the envelope before task-output validation; malformed usage leaves cost unknown. Wrong-shaped cache/tool metadata is rejected, and future numeric service-tool counters still suppress unsupported pricing. Unknown response fields are stripped from the accounting projection; the original SDK message remains transient input to the caller's required output validator. The ledger still receives only its existing numeric/allowlisted metadata. No AI song-analysis integration or live request was added.

The official SDK repository exposes a generated OpenAPI mock specification. We record its source/revision but consume full API types through SDK 1.16.0 rather than maintaining a second generated client. See [source evidence](../../.ai/research/provider-contract-sources.md). Upstream verification is in the [provider-contract task](../../.ai/tasks/provider-contracts.md).
