# One-run admin token processing

Entry point: `processTokens(root, sourceInput, ports)` in `coordinator.ts`. Local UI: `npm run process:song`, http://127.0.0.1:4325/.

Flow: ordinary morphology/dictionary/ELELex → bounded source retries → contextual identity recovery → ordinary enrichment → essential lexical gaps only → optional final ordinary lookup → reconciled original-form report. Translation is separate. No broad enrichment, AI frequency or learner-level estimates. Frequency absence is allowed.

`result.ts` defines strict runtime-validated result types; `request.ts` validates the song selector. Reusable grammar/source contracts remain under `lib/contracts/`. Result states distinguish usable lexical coverage, names, vocalizations, review and retry. Readiness is not a promise that every reading is complete or contextually selected. All source alternatives remain evidence; compound components retain separate meanings.

The local admin host uses authenticated Codex GPT 6.2 Astra low, enforces native JSON Schema and semantic validators, and caches validated responses by prompt/input fingerprint. Lexical cache keys ignore batch IDs; contextual identity keys retain context. Failures and unresolved calls are not treated as completed facts. Successful dictionary lookups have a seven-day local reuse window. At most two ordinary retries are attempted per pass, respecting the provider's failure-cache delay. Longer Retry-After periods remain RETRY for a later run. AI does not recursively retry its own output.

Private application state lives in ignored `.local/token-runs/`, written atomically with owner-only permissions. It contains dictionary evidence, contextual AI outputs and result checkpoints; never commit it. The last reconciled report can be restored without retaining the original full lyric source. The old experiments remain separate and are not dependencies of the new coordinator. The shared Codex adapter is still used.

This is local admin processing, not a public endpoint or production Prisma writer. Source/AI provenance remains visible; schema validity does not certify linguistic truth. AI proposals are not silently published to users or converted into context-free aliases. Production deployment/authentication and the previously designed database remain outside the local runner.

## Database-first wrapper

`processTokensWithDictionary` in `persistent.ts` reads accepted local PostgreSQL entries before the source/AI pipeline, then writes a strict lexical projection atomically. The runner uses this wrapper. AI proposals remain separate from accepted aliases. See [storage and setup](../../database/README.md). Earlier no-writer statements above describe the standalone core, not the current admin wrapper.
