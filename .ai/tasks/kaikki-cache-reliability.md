---
status: backlog
branch: null
updated: 2026-12-05
---

# Kaikki cache reliability

## Outcome and scope

Owner deferred this work while reviewing mapped data. Retain successful independent dictionary lookups across restarts, allow temporary failures to retry and preserve diagnostic failure categories. No lyrics, excerpts, occurrence positions or contextual translations in a durable cache. Source evidence remains separate from accepted dictionary entries.

## Done when

- Successful lookups are reused under an explicit source/version/expiry policy.
- Temporary failures do not remain cached indefinitely; retries are bounded and respect upstream responses.
- Failure categories distinguish missing records, invalid records, HTTP errors and transport/timeouts without retaining sensitive payloads.
- Focused verification demonstrates recovery and successful-result reuse.

## Current checkpoint

2026-12-04: current service caches all results, including failures, in process memory; restart/clear removes them. Selected-song reload reported 290 failed lookups. Cached `mujer` was `FAILED / SOURCE_UNAVAILABLE`; a later single direct request returned HTTP 200 and parsed as NOUN with two English glosses and zero invalid records. Original failure cause is unknown because the adapter collapses transport and non-404 HTTP failures into one reason.

## Next step

Durable reuse across restarts remains deferred. Choose an independent source-cache format/version/expiry policy when that work resumes. Failure diagnostics and bounded explicit-run recovery are now implemented by the linked UI follow-up.

## Research

- [Kaikki investigation](../research/kaikki-spanish-dictionary.md)
- [Current service](../../lib/linguistics/KaikkiDictionaryService.ts)

## Knowledge impact

No behavior changed. Existing [storage boundaries](../knowledge-base/storage.md) remain applicable.

## Delivery

Pending; no implementation, commit or push.

## Partial implementation — 2026-12-05

[Inspection cleanup](inspector-data-cleanup.md) adds explicit transport/HTTP/timeout/rate-limit reasons, HTTP status/Retry-After metadata and a minimum 30-second failed-result cooldown. Failed entries can be requested again on the next explicit run after cooldown; successful results still reuse memory. Rate-limit Retry-After is respected. Inspector connection attempts now allow at least two seconds per address while keeping request deadlines. Unit tests verify failure recovery and successful-result reuse. Persistent successful lookup caching remains backlog; no durable cache was added.
