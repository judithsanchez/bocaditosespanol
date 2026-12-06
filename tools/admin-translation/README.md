# Admin translation run

Run `npm run db:start`, `npm run db:generate`, `npm run db:migrate`, then:

```bash
npm run translate:admin -- 25101990
```

This explicitly starts a local Codex `gpt-6.2-astra` low-effort subscription call for the LRCLIB record. It uses native `--output-schema`, then Zod and exact sentence coverage/order validation. The same execution is now started automatically alongside token enrichment for LRCLIB songs. Both APP_ENV=dev and APP_MODE=admin are required for subscription execution and persistence. The separate learner API executor uses Sonnet 5.5 and returns content in memory without database writes; a public learner processing endpoint is not implemented.

Each sentence contains natural and literal English, nullable `contextExplanation`, and review flags. An explanation is one or two useful sentences about an idiom, slang, wordplay, a supported cultural reference or grammar; ordinary lines may return null. Surrounding-sentence `context` remains input, not a learner-facing explanation. Flags describe uncertainty, not teaching notes.

The admin writer stores the exact source revision and append-only run snapshot in local PostgreSQL. Metadata includes model, low effort, schema/prompt version, duration and token counts; subscription dollar cost is unknown. Reruns create new run IDs, reusing an identical source revision. Database triggers reject updates/deletes of admin history. A failed provider attempt records a FAILED run rather than a complete translation. Source/response bodies are not written to logs or Git.

The Song record may be an unpublished LRCLIB-linked draft with no selected YouTube video. Learner publication contracts still require a video. This command has no public endpoint: admin records are not read by the user response/cache projection, and a future deployed admin UI still needs authentication.

[Shared translation contracts](../../lib/contracts/translation/README.md) · [Admin writer](../../lib/database/AdminTranslationRepository.ts)

Title and artist display credit come from the same LRCLIB record as the lyrics and are saved before translation. Re-imports update those source-owned fields without duplicating credits or changing saved translations.
