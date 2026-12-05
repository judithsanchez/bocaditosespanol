---
status: done
branch: codex/data-model-design
updated: 2026-12-02
---

# Install Claude SDK and track local usage

## Outcome and scope

Install the official TypeScript client SDK for direct Messages API calls. Add local, Git-ignored usage statistics, token-based cost estimates, a user-reported credit snapshot and a readable report to guide optimization. Open LRCLIB for selecting the first song. Preserve the existing uncommitted non-AI refactor. No live AI call, lyric download, credentials change, migration, commit or push.

## Done when

- [x] SDK installed with npm/lockfile using pinned Node.
- [x] Tracked request boundary records allowlisted counters, latency, outcomes and estimates; no prompts, lyrics, translations, raw responses or credentials.
- [x] Local report separates observed usage, estimated spend, unknown charges and user-reported remaining credit.
- [x] Logs/balance files are ignored by Git; commands and integration limits are documented.
- [x] Focused offline checks and existing regression comparison completed; LRCLIB opened.

## Current checkpoint

Installed SDK 1.16.0 and a standalone tracked Messages boundary. Report commands, versioned rates and append-only allowlisted events are implemented. The supplied balance is stored only in the ignored ledger. LRCLIB's search page was opened and verified in the browser. No song selected or downloaded.

## Next step

Setup complete. Next scope: choose a song/model, connect validated structured-output prompts to the existing song handoffs, and evaluate a bounded live run. Credentials and prompts remain unconfigured; no automatic song integration or spend cap is claimed.

## Verification

Node 20.19.0: focused strict compilation passed; 46 inline accounting/client checks and all 103 prior non-AI checks passed with network denied. Jest remains 26 passed / the same 7 failed; full compiler diagnostics match all 29 prior errors. Local stats report no requests. Git ignores both ledger and generated report build output. No provider request was made.

Npm's SDK peer resolution selected Zod 3.25.76 within the existing dependency range. Initial audit added a vulnerable webhook dependency path; overriding standardwebhooks to compatible 1.3.0 removed that path. Final audit: nine existing vulnerabilities (one low, seven high, one critical); unrelated dependency remediation deferred.

## Knowledge impact

[Usage guide](../../lib/ai/README.md) and [source findings](../research/claude-api-accounting.md) document implemented behavior and unknowns. Existing non-AI steps remain provider-independent. Sanitized operational notes saved in personal-codex; learning capture queued because that repository has unrelated changes.

## Delivery

Local changes only; no commit/push or deployment.
