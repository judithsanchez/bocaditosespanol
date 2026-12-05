# External provider contracts

All external integrations use a provider folder containing raw validation schemas, inferred types and [upstream provenance](apertium/upstream.json). Full application records remain in the domain folders.

`external data → raw schema → adapter / coverage checks → application schema`

| Provider | Input format | Contract files | Upstream reference |
| --- | --- | --- | --- |
| Apertium | HTTP JSON array of analysis tuples | [Raw response](apertium/raw/analysis-response.ts), [row](apertium/raw/analysis-row.ts), [batch separator](apertium/raw/separator-row.ts) | [upstream.json](apertium/upstream.json) |
| UniMorph | Pinned local TSV dataset | [Raw row](unimorph/raw/row.ts), [field](unimorph/raw/field.ts) | [upstream.json](unimorph/upstream.json) |
| LRCLIB | HTTP JSON lyric record | [Raw record](lrclib/raw/record.ts) | [upstream.json](lrclib/upstream.json) |
| Kaikki | HTTP JSONL dictionary records | [Raw entry](kaikki/raw/entry.ts), [mapped evidence](kaikki/entry.ts), [all files](kaikki/README.md) | [upstream.json](kaikki/upstream.json) |
| EFLLex | Pinned TSV dataset | [Raw row](efllex/raw/row.ts), [mapping rules](efllex/README.md) | [upstream.json](efllex/upstream.json) |
| ELELex | Pinned quoted TSV dataset | [Raw row](elelex/raw/row.ts), [all files](elelex/README.md) | [upstream.json](elelex/upstream.json) |
| Anthropic | Official SDK Messages response | [SDK types](anthropic/sdk-types.ts), [raw envelope](anthropic/raw/message.ts), [raw usage](anthropic/raw/usage.ts), [all files](anthropic/README.md) | [upstream.json](anthropic/upstream.json) |

## Ownership

These Zod schemas validate the fields this application consumes. They are maintained locally against the documented upstream sources. They are not generated full-provider OpenAPI specifications. Unknown object fields are stripped from projections. Array/TSV rows must have the expected shape; unsupported native linguistic tags remain evidence for mapping rather than being guessed or silently removed.

Apertium/LRCLIB: no official OpenAPI found in the inspected sources. UniMorph: a TSV dataset, so OpenAPI is not its data contract. Kaikki: English-edition extractor TypedDict/field documentation. Anthropic: official SDK types and a public generated OpenAPI mock specification; the full API is consumed through the pinned SDK. [Research and exact scope](../../../.ai/research/provider-contract-sources.md).

## Runtime boundaries

- Apertium validates tuples, then checks batch separators, word correspondence and coverage. Mapped results use [morphology contracts](../morphology/README.md).
- UniMorph validates streamed rows once, counts ignored malformed rows and checks the pinned file checksum before returning results. Unknown tags are preserved. Mapped paradigms use the same morphology contracts.
- LRCLIB strips unused metadata; the adapter handles source segmentation and plain/LRC selection. Lyrics stay transient.
- Kaikki strips unsupported raw fields and maps selected independent lexical evidence. It does not publish accepted dictionary entries.
- Anthropic validates consumed envelope fields and selected usage counters. Raw cache/tool metadata of the wrong shape is rejected; invalid accounting returns unknown cost. The SDK's original message remains transient input to the required task-output validator. Only allowlisted numeric metadata enters the [usage ledger](../ai/README.md); no message content is logged. Song-analysis integration remains pending.

Every folder records sources, checked dates and reference revisions in `upstream.json`. Those references do not imply a pinned live server. No automatic schema download/update, generated client installation or additional provider call is required.

[All application contracts](../README.md).
