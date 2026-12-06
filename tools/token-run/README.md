# Process another song

Use the project's Node 20.19.0, `npm ci`, `npm run setup:morphology` and `npm run setup:vocabulary` if the public datasets are absent. Run `npm run db:start`, `npm run db:generate` and `npm run db:migrate` ([database setup](../../lib/database/README.md)). Start `npm run process:song` and open http://127.0.0.1:4325/.

Enter an LRCLIB record ID (or paste lyrics), then **Run processing**. Startup and viewing saved results make no AI calls. Pressing Run authorizes the two required local AI stages when needed. The UI shows stage progress, exception words and all words with their own lemma meanings. Rerunning reuses successful saved responses and retries failures; no manual transfer between preview servers is needed.

Codex GPT 6.2 Astra low is the default for both token AI stages. No silent paid API fallback. Native structured output plus semantic validation is applied to fresh and cached responses. Local CLI authentication is required. Source retrieval and initial dictionary enrichment require network access.

English routing uses offline franc-min plus conservative lexical anchors and a count-in rule. It is a heuristic, especially on short/mixed-language lines; routing decisions are visible under Run details. It is not proof of language or a universal language detector. Uncertain/unsupported words remain review items, not silently excluded.

Private state: `.local/token-runs/`; code builds: ignored `logs/token-run/.build`. Refreshing reads state. Stopping loses transient source views but preserves completed response checkpoints and the last result. Do not delete caches to retry failures. Old comparisons on 4320–4324 are historical and unnecessary for this runner.

See [coordinator contract and boundaries](../../lib/pipelines/token-run/README.md). Validated lexical records are saved to local PostgreSQL; accepted records bypass repeated processing. No production DB writes occur. LRCLIB song runs automatically translate the saved source in parallel with word processing, using GPT-6.2 Astra low under the required dev/admin configuration. Completion waits for translation persistence; translation failure preserves saved word results and reports failure. Raw pasted-text lexical diagnostics have no song identity and remain token-only.

LRCLIB processing also saves an immutable admin lyric revision before enrichment, independently of translation. This makes the reading screen available without AI translation. Identical text and sentence spans reuse the same revision ID; existing revisions are not overwritten. Verified 2026-12-05: backfilled the completed DtMF source (59 sentences), repeated save reused its ID, and the admin activity endpoint returned HTTP 200 with translation status NOT_RUN. No new AI call was needed.

## Explicit local admin configuration

Set `APP_ENV=dev` and `APP_MODE=admin` in the project `.env` (see `.env.example`). Both the token runner and translation CLI load these server-side and refuse to start their write workflow with missing or other values. Restart after changes. This is a local-tool guard, not authentication; public learner routes remain separate. The frontend never receives these settings or secrets. LRCLIB-selected songs save their full admin lyric revision before token enrichment; a later enrichment failure cannot silently leave the source only in memory. Existing identical revisions are reused. Scratch pasted lyrics without a catalogue song ID remain outside this song-save path.

## Local processing history

Each new token-processing run writes `.local/processing-logs/<runId>.jsonl` with start time, LRCLIB ID, stage durations and a final summary: processed/reused DB counts, word forms and outcomes, AI cache reuse/timings, exclusions and safe error codes. Logs are private, ignored by Git, and retained until manually removed. No lyrics, sentence contexts, prompts, translations, credentials or raw exception messages are written. Runs are separate files; an interrupted/crashed process leaves a log without a `finished` event, rather than falsely claiming completion. Earlier runs are not retroactively reconstructed. Translation CLI logs are outside this token-run history. A logging failure is reported; no log is silently fabricated.

Admin review API (trusted loopback only): GET `/reviews` lists songs; GET `/reviews/{songId}` loads the latest saved analysis with applied owner decisions; POST to that path accepts the strict shared review-decision contract. POST requires the allowlisted Origin and X-Token-Run header. These routes are write-capable admin tools, separate from read-only API listeners. New LRCLIB runs persist AdminTokenRun after enrichment; source snapshots and translations are not copied into run logs.

Dictionary curation (2026-12-06): GET `/dictionary/meanings?form=...` returns live entries including deleted senses/translations. POST `/dictionary/meanings` accepts the strict `meaningDecisionSchema`: entryId, senseId, optional translationId, and UP/DOWN/DELETE/RESTORE. Writes require an allowlisted Origin and X-Token-Run: 1, a bounded body, valid parent-child membership, and idle processing/review state. Deletion is reversible, not physical. Curation shares the import transaction lock and never runs providers/AI. The read-only listeners remain read-only.
