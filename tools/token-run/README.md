# Process another song

Use the project's Node 20.19.0, `npm ci`, `npm run setup:morphology` and `npm run setup:vocabulary` if the public datasets are absent. Run `npm run db:start`, `npm run db:generate` and `npm run db:migrate` ([database setup](../../lib/database/README.md)). Start `npm run process:song` and open http://127.0.0.1:4325/.

Enter an LRCLIB record ID (or paste lyrics), then **Run processing**. Startup and viewing saved results make no AI calls. Pressing Run authorizes the two required local AI stages when needed. The UI shows stage progress, exception words and all words with their own lemma meanings. Rerunning reuses successful saved responses and retries failures; no manual transfer between preview servers is needed.

Codex GPT 6.2 Astra low is the default for both token AI stages. No silent paid API fallback. Native structured output plus semantic validation is applied to fresh and cached responses. Local CLI authentication is required. Source retrieval and initial dictionary enrichment require network access.

English routing uses offline franc-min plus conservative lexical anchors and a count-in rule. It is a heuristic, especially on short/mixed-language lines; routing decisions are visible under Run details. It is not proof of language or a universal language detector. Uncertain/unsupported words remain review items, not silently excluded.

Private state: `.local/token-runs/`; code builds: ignored `logs/token-run/.build`. Refreshing reads state. Stopping loses transient source views but preserves completed response checkpoints and the last result. Do not delete caches to retry failures. Old comparisons on 4320–4324 are historical and unnecessary for this runner.

See [coordinator contract and boundaries](../../lib/pipelines/token-run/README.md). Validated lexical records are saved to local PostgreSQL; accepted records bypass repeated processing. No production DB writes or translations occur.

LRCLIB processing also saves an immutable admin lyric revision before enrichment, independently of translation. This makes the reading screen available without AI translation. Identical text and sentence spans reuse the same revision ID; existing revisions are not overwritten. Verified 2026-12-05: backfilled the completed DtMF source (59 sentences), repeated save reused its ID, and the admin activity endpoint returned HTTP 200 with translation status NOT_RUN. No new AI call was needed.

## Explicit local admin configuration

Set `APP_ENV=dev` and `APP_MODE=admin` in the project `.env` (see `.env.example`). Both the token runner and translation CLI load these server-side and refuse to start their write workflow with missing or other values. Restart after changes. This is a local-tool guard, not authentication; public learner routes remain separate. The frontend never receives these settings or secrets. LRCLIB-selected songs save their full admin lyric revision before token enrichment; a later enrichment failure cannot silently leave the source only in memory. Existing identical revisions are reused. Scratch pasted lyrics without a catalogue song ID remain outside this song-save path.
