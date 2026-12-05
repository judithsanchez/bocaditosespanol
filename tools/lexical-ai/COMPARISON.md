# Contextual round-1 comparison

Start from the repository root, with the song inspector running on 4318:

```sh
node --env-file=.env tools/lexical-ai/compare-server.cjs
```

Open http://127.0.0.1:4323/. Startup prepares and freezes the current 18-word queue with containing sentences in memory. It makes no AI calls. If the queue has changed, preparation stops instead of silently expanding the experiment.

After explicit owner authorization, commit and push master. Then start one comparison:

```sh
curl -X POST -H 'Origin: http://127.0.0.1:4323' -H 'X-Identity-Comparison: 1' http://127.0.0.1:4323/run
```

The server requires a clean master matching its upstream before making calls. Exactly one run per process: Sonnet 5.5 and Opus 5.5 (native API JSON schema, medium effort), then Codex gpt-6.1-sol (low effort, output-schema, ephemeral/read-only, custom configuration and tools disabled). Identical prompt text, input snapshot and output schema; API system-role versus CLI user-role envelopes and different efforts are labelled comparison limits.

Schema validation plus occurrence/candidate reference checks are mandatory. Invalid structured responses remain inspectable in memory with failed status. No automatic reruns, database writes, round-2 review or deterministic followup is performed by this comparison.

Timing includes each request/harness round trip. API estimates use returned usage and the versioned local rate card. Codex subscription cost is unknown, not zero. Only content-free API usage metrics enter ignored logs. Contexts and results remain in memory; stopping loses them. Refreshing does not rerun AI. The temporary CLI file contains only the non-content JSON schema.

## Verified comparison — 2026-12-05

Execution revision a8dec59 was pushed before the run. All three models returned 18 items and 47 per-occurrence decisions and passed strict validation. Sonnet: 35.147 seconds, estimated $0.081292; Opus: 68.316 seconds, $0.191384; Codex: 89.630 seconds, subscription dollar cost unavailable. These are single-run observations, not quality ratings. No accepted dictionary writes or enrichment followups occurred.
