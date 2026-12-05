# kaikki contracts

English-edition extraction has TypedDict definitions and field documentation; JSON schemas for other Wiktionary editions are not interchangeable. Local raw schemas retain only consumed fields. Runtime record hashes/timestamps remain provenance; this reference is not an upstream version pin.

[Upstream contract and provenance](upstream.json) · [All providers](../README.md)

- [raw/](raw/README.md)

| File | Schema / export | Type |
| --- | --- | --- |
| [attribution.ts](attribution.ts) | `dictionaryEvidenceAttributionSchema` | `DictionaryEvidenceAttribution` |
| [entry.ts](entry.ts) | `dictionaryEvidenceEntrySchema` | `DictionaryEvidenceEntry` |
| [form.ts](form.ts) | `dictionaryEvidenceEntryFormsSchema` | `DictionaryEvidenceEntryForms` |
| [lookup-reason.ts](lookup-reason.ts) | `dictionaryEvidenceLookupReasonSchema` | `DictionaryEvidenceLookupReason` |
| [lookup-state.ts](lookup-state.ts) | `dictionaryEvidenceLookupStateSchema` | `DictionaryEvidenceLookupState` |
| [lookup-word.ts](lookup-word.ts) | `lookupWordSchema` | `LookupWord` |
| [lookup.ts](lookup.ts) | `dictionaryEvidenceLookupSchema` | `DictionaryEvidenceLookup` |
| [provenance.ts](provenance.ts) | `dictionaryEvidenceLookupProvenanceSchema` | `DictionaryEvidenceLookupProvenance` |
| [reference-kind.ts](reference-kind.ts) | `referenceKindSchema` | `ReferenceKind` |
| [reference.ts](reference.ts) | `referenceSchema` | `Reference` |
| [relation-kind.ts](relation-kind.ts) | `dictionaryEvidenceRelationsKindSchema` | `DictionaryEvidenceRelationsKind` |
| [relation-state.ts](relation-state.ts) | `dictionaryEvidenceRelationsStateSchema` | `DictionaryEvidenceRelationsState` |
| [relation.ts](relation.ts) | `dictionaryEvidenceRelationsSchema` | `DictionaryEvidenceRelations` |
| [report.ts](report.ts) | `dictionaryEvidenceSchema` | `DictionaryEvidence` |
| [sense-kind.ts](sense-kind.ts) | `dictionaryEvidenceEntrySensesKindSchema` | `DictionaryEvidenceEntrySensesKind` |
| [sense.ts](sense.ts) | `dictionaryEvidenceEntrySensesSchema` | `DictionaryEvidenceEntrySenses` |
| [stats.ts](stats.ts) | `dictionaryEvidenceStatsSchema` | `DictionaryEvidenceStats` |
| [text.ts](text.ts) | `text` | `Text` |

## Failure diagnostics — 2026-12-05

[lookup.ts](lookup.ts) carries optional transient [failure.ts](failure.ts) metadata: HTTP status and parsed Retry-After milliseconds. Reasons distinguish connection timeout, network error, HTTP failure, rate limiting, invalid records, oversized body and a missing sample. Only FAILED lookups may carry transport diagnostics. Error messages, response bodies and credentials are never copied into these fields. This is provider evidence, not a persistent dictionary record. Failed lookups expire from memory reuse after a minimum 30-second cooldown or longer Retry-After; the next explicit run may retry them.
