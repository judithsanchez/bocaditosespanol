# Claude Code headless translation comparison

Status: done (authorized Codex alternative; Claude not run). Created 2026-12-05.

Owner authorized installing the official CLI and trying the same Sonnet 5.5 translation prompt/input with enforced JSON schema. Preserve prior API comparison process/results; no API model substitution or silent change of authentication. Inspect CLI auth through its supported interface. Use no-session-persistence and no general tools; keep lyrics/results transient. No tests, commit or push.

Acceptance: verify local CLI support and authentication; run once if supported; compare structured result, time and reported cost with the prior API result. If not possible, report the concrete limitation without replacing the requested approach.

Research: official [setup](https://code.claude.com/docs/en/setup), [headless execution](https://code.claude.com/docs/en/headless), [CLI reference](https://code.claude.com/docs/en/cli-reference), checked 2026-12-05. --json-schema is distinct from --output-format json; --bare excludes subscription auth, so do not select it silently when comparing the laptop login.

Checkpoint: Claude Code 2.1.337 is installed at ~/.local/bin/claude; local help confirms headless --json-schema support. Supported auth status reports loggedIn=false and authMethod=none. Waiting for the owner to sign in through the CLI. No model call made; existing API comparison preserved.

2026-12-05: Owner reports a free Claude plan and explicitly redirected the experiment to Codex/ChatGPT, gpt-6.1-sol at low effort. Official Claude setup documentation excludes free accounts. Codex login status confirms ChatGPT authentication; local model catalog supports requested model/effort. Running ephemeral headless output-schema comparison with preserved original API result at port 4321. No API key substitution.

Result: gpt-6.1-sol low via ChatGPT-authenticated codex exec completed in 73,010 ms; schema and 76 ordered IDs validated; 76 translations. Reported usage 19,385 input / 3,347 output tokens. No dollar charge reported. Original Sonnet result retained: 31,504 ms and estimated $0.070530. Browser verified two-column view at localhost:4321. Translation instructions are identical but supplied as CLI user input, with Codex harness instructions added; not a controlled API model-only benchmark. Script syntax check passed; no tests run. Starting codex-server.cjs makes one new run; refresh does not. No commit/push.
