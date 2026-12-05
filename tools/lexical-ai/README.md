# Three-token lexical experiment

Run from the repository root:

```sh
node tools/lexical-ai/server.cjs
```

Open http://127.0.0.1:4322/. Default mode fetches non-AI evidence for avelino, desafina'o and tumbao and displays the exact prompts and input payloads. No AI request or dictionary write occurs.

For an explicitly requested live API experiment, stop the preview process first and run:

```sh
node --env-file=.env tools/lexical-ai/server.cjs --run
```

This makes paid native structured-output requests using Sonnet 5.5, validated with Zod and semantic checks. Credentials use ANTHROPIC_API_KEY (or the existing private CLAUDE_CODE fallback). Never paste or commit keys. Content-free request metrics use the existing ignored usage ledger. Outputs stay in process memory; closing the process discards them. No automatic retries or accepted dictionary writes.

The initial review preview is rebuilt after actual identity recovery. A preview does not contain simulated AI output. Headless subscription execution is not wired into this harness; orchestration callbacks permit a later adapter. The existing song inspector remains separate.

For the authorized full-song round-1 contextual experiment, use [the comparison runner](COMPARISON.md). The three-token standalone probe is not a song-context experiment.
