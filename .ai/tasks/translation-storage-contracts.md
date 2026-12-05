# Translation storage contracts

Status: done. 2026-12-05.

Implement the accepted user API/browser-cache and admin headless/database-history split in focused types, Zod contracts, mapping helpers and Prisma design. Preserve exact admin source revisions and separate runs; reject admin records on the user boundary. No database exists: no migration or endpoint security is claimed. User cache TTL and request scope remain undecided.

Owner requested commit and push. Preserve unrelated pre-existing vocabulary and design work. No tests; use typecheck, formatting, structural checks and focused command validation. Existing comparison artifacts must remain live without further model calls.

Verified: typecheck, format, structural links/imports, Prisma 7.10.1 format/validate and diff whitespace all pass. No tests or model calls run. Added inferred types, strict audience/storage contracts, cross-record validation, cache expiry reader and allowlisted Prisma-shaped projections. Runtime adapters, generated client and access enforcement remain pending.

Git: PR #18 already merged; zero open PRs verified. Local master fast-forwarded and ongoing changes preserved without stash/reset. Commit/push requested directly on master. Unrelated vocabulary/design changes excluded.
