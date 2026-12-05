# Verbix

Checked 2026-12-01. **Screened candidate, not integrated or invoked.** See the [comparison](../../research/spanish-morphology-tools.md) and [investigation task](../../tasks/grammar-tool-investigation.md).

## Access and capabilities

[Verbix API](https://api.verbix.com/) advertises free services, but the [JSON finder](https://api.verbix.com/finder) requires an API key in the request path and documents a limited daily quota. No numerical allowance was verified. It returns candidate infinitive information, not a full grammar analysis contract.

The [conjugator](https://api.verbix.com/conjugator/html) is documented as an HTML/widget integration with a developer key. It is not automatically a clean structured-data source for database backfill.

## Limits and recommendation

No account created, sample credential reused, API request executed or latency measured. Durable storage, bulk reuse, precise quotas and service guarantees remain unverified. The documentation does not establish generative-AI token billing, but key registration is required for these interfaces.

**Verdict:** outside the preferred no-key shortlist. Consider only if registration is acceptable and structured output/reuse terms fit; local tools and downloadable data better match the current requirement. A free API is not necessarily anonymous or suitable for bulk import.
