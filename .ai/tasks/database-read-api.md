---
status: done
branch: master
updated: 2026-12-05
---

# Database read API for the UI

## Outcome and scope

Owner requested comprehensive UI retrieval of persisted data, without login endpoints. Provide local read-only learner and admin listeners, explicit typed projections, validated requests/responses, bounded pagination, generated OpenAPI and browser-safe clients. No AI executions, writes, authentication, deployment or commit. Preserve concurrent frontend work and use its existing domain contracts where applicable.

## Done when

- [x] Learner catalogue/song/grammar/vocabulary and accepted dictionary lookup/detail resources never expose admin lyrics or translation history/candidate data.
- [x] Admin retrieves draft songs, immutable source revisions, translation history, sentence translations/explanations/flags, dictionary details and review proposals.
- [x] UI can read a saved song sentence-by-sentence with original token spans and dictionary alternatives; missing data stays explicit.
- [x] Requests, responses, pagination, errors and clients are typed/validated; OpenAPI describes every route; no silent unbounded lists.
- [x] Local-only binding, exact Host/Origin restrictions, read-only methods, timeouts, safe errors, shutdown and no content logs.
- [x] Live read-only probes against PostgreSQL verify positive/negative cases, boundaries and pagination; relevant type/format/structure checks pass. No tests created or run.
- [x] Setup, client examples, missing metadata/data limitations and rollout boundary documented.

## Current checkpoint

Existing frontend is being built in another task and uses mocks. PostgreSQL has canonical dictionary records and an admin translation run. Public SongResponse requires artists and YouTube selection, which the current admin draft lacks; do not fabricate or publish it. Both read interfaces remain loopback-only; local admin listener is not production authorization.

## Verification — 2026-12-05

- Separate live listeners: learner 4327 (17 resource GET routes), admin 4328 (25), plus each generated OpenAPI document. No login/mutation/AI routes.
- Traversed all 410 entries with stable pagination; 820 detail/sense reads passed response validation. Checked both `ven` lemma alternatives and paged grammar. Current empty variants/formations/relations/regions/profile/vocabulary return truthful empty/null responses; their nonempty mappings were reviewed against Prisma/shared contracts, not seeded with invented data.
- Retrieved all 76 immutable source sentences through pinned activity pages: original token spans matched, both translations present, 30 explanation notes and six flagged sentences; full saved source/run reads passed.
- Candidate entry and candidate senses are hidden from learner lookup/detail; private routes/draft song are 404 on learner listener. Admin queues expose two candidate senses and 21 recovery proposals.
- Invalid UUIDs/limits/cursors, unknown/duplicate/control-character queries, mismatched run/source, non-read methods, hostile Host/Origin, allowed CORS/HEAD/OPTIONS and empty final pages checked. Raw node:http was needed to exercise Host because fetch normalized that header.
- Unconfigured socket returned sanitized HTTP 503 + Retry-After without disturbing the real DB. PostgreSQL SHOW confirmed read-only mode and five-second statement timeout; a no-op UPDATE was rejected. Normal read API restored afterward.
- Typed client read, request validation, typed 404 and cancellation passed; a browser library bundle built without Prisma/server imports. Generated OpenAPI has all registered routes and no unresolved references.
- Backend/frontend typecheck, formatting, structural checks and diff checks passed. No tests or test files created. API queries did not write records or invoke AI.

## Attempts and findings

Mixed Zod versions required a small converter type boundary to avoid excessively deep TypeScript generics; both actual runtime validators remain intact. Review also caught that strict selection schemas cannot parse a complete Prisma row: only selection fields are projected before evaluating them. Admin vocabulary returns all saved owner-selection fields while learner vocabulary returns selected accepted links only.

## Next step

Frontend integration is a separate task. Use the typed client and API guide; the learner activity workflow must not consume saved admin translations. Follow-up 2026-12-05: LRCLIB title/artist metadata is now imported and backfilled. The existing draft still needs a selected YouTube video before appearing in the learner catalogue.

## Knowledge and delivery

API guide, contract index, architecture and translation workflow notes updated. Implementation verified on master; commit/push requested 2026-12-05. Git history is the delivery record; no production deployment. Private operational runbook updated, with unrelated private changes preserved.
