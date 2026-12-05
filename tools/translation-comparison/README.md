# Temporary translation comparisons

Verified 2026-12-05. [Admin preview direction](../../.ai/knowledge-base/local-ai-preview.md) · [AI assistant procedure](../../.ai/skills/local-ai-preview/SKILL.md).

Use Node from `.nvmrc` and installed npm dependencies. Run commands from the repository root. These are development experiments, not the product orchestrator.

## Inspect existing results first

- Three-model Claude API comparison: http://127.0.0.1:4320/
- Preserved Sonnet API versus Codex low-effort comparison: http://127.0.0.1:4321/

Refresh only reads results. Restarting either server triggers new model usage. Do not restart a working comparison merely to view it. Results are memory-only and cannot be recovered after stopping the process.

## Direct API comparison

With a privately configured project `.env`:

```sh
node --env-file=.env tools/translation-comparison/server.cjs
```

Startup compiles the runner, fetches/prepares its configured song and sends three concurrent requests (Haiku/Sonnet/Opus). This is not a single-Sonnet command. Review `run.ts` for current models/input/settings before explicitly starting a new experiment. API usage metrics go to ignored logs; source and outputs stay in memory.

## Codex comparison

Prerequisites: `codex` in PATH, `codex login status` confirms the intended ChatGPT login, requested model available, and the API comparison above is already finished and still running. The runner imports its compiled translation schema from ignored build output created by that API server.

```sh
node tools/translation-comparison/codex-server.cjs
```

Startup copies the existing input and Sonnet output in memory, then invokes one `codex exec` run with `gpt-6.1-sol`, low effort, `--output-schema`, `--ephemeral`, ignored user configuration, read-only sandbox, and shell/multi-agent features disabled. It writes only the content-free JSON schema into a fresh temporary working directory. It does not call the Claude API again.

View port 4321 for side-by-side contextual/literal output, flags, time and tokens. Dollar cost is unknown for the ChatGPT-authenticated run; do not label it zero. The translation instructions are identical, but the agent envelope differs from the API system prompt.

No automatic retry, persistent translation export, DB writer or UI Run button exists. The current runner is coupled to the live original comparison; an independent admin runner is future work. Stop only the relevant process when finished; restarting consumes usage again. No tests are required or run for viewing this artifact.
