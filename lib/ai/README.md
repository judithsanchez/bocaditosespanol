# Claude requests and local accounting

Verified locally on 2026-12-02. Direct Messages SDK installed; no live request made. The song orchestrator still needs its prompts and provider adapter connected.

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

## Dependency and verification notes

Installed `@anthropic-ai/sdk` 1.16.0; npm selected Zod 3.25.76 within the existing range. `standardwebhooks` is overridden to 1.3.0, within the SDK's supported range, to avoid 1.4.1's vulnerable Ed25519 dependency. Webhooks are not used. Revisit the override when upgrading the SDK.

Focused strict compilation and 46 inline accounting/client checks passed with network denied. All 103 prior non-AI checks passed with the resolved dependencies. Existing Jest results remain 26 passed / 7 failed; all 29 baseline TypeScript diagnostics remain unchanged. Audit reports nine existing vulnerabilities; no newly introduced SDK dependency appears in the final audit. Live auth, API billing accuracy, linguistic quality and webhook behavior remain unverified.

See the [task record](../../.ai/tasks/claude-usage-tracking.md) and [source findings](../../.ai/research/claude-api-accounting.md).
