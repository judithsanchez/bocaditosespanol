# External provider contract sources

Verified 2026-12-04 for [uniform provider contracts](../tasks/provider-contracts.md). Question: can all current integrations use official OpenAPI contracts?

## Findings

| Provider | Official evidence | Consequence |
| --- | --- | --- |
| Apertium | [APy documentation](https://wiki.apertium.org/wiki/Apertium-apy) and [analysis handler](https://github.com/apertium/apertium-apy/blob/d9b02fbfb02fad4bbdcf6f7b43ae5d66ceee988e/apertium_apy/handlers/analyze.py). Inspected recursive repository tree had no OpenAPI/Swagger/schema file. Handler produces pairs of native analysis and surface text. | Maintain a small raw tuple contract; do not label it an official generated API client. |
| LRCLIB | [API reference](https://lrclib.net/docs.txt) defines response fields. No OpenAPI/Swagger/schema file found in the [inspected repository tree](https://github.com/tranxuanthang/lrclib/tree/ffdfed4dd8288f9065f5562508c13705cbe0436c), or linked specification in the inspected reference. | Maintain a consumed-field schema. Search results from third-party API catalogues are not official specifications. |
| UniMorph | [Official format guideline](https://github.com/unimorph/unimorph/blob/master/versioning_guideline.md) describes lemma, form and semicolon-separated features in three tab-separated columns; [Spanish dataset](https://github.com/unimorph/spa/tree/b9655efb0e5ce0f99809badaa7f4e93017ab8430) is pinned by this project. | This integration reads a dataset, not an HTTP API. Validate TSV tuples and preserve independent checksum verification. |
| Kaikki | [Wiktextract README](https://github.com/tatuylonen/wiktextract/blob/master/README.md) says the English edition has field documentation and [TypedDict models](https://github.com/tatuylonen/wiktextract/blob/master/src/wiktextract/extractor/en/type_utils.py), whereas other editions provide JSON schemas. | Spanish language entries from English Wiktionary use the English extractor contract; a Spanish-edition JSON schema is not a substitute. |
| Anthropic | [Official SDK mock specification](https://github.com/anthropics/anthropic-sdk-typescript/blob/e63850c48d2718df49897f5767f754b91d3d45c2/scripts/mock-spec.json.gz) was downloaded into memory and decoded: OpenAPI 3.1.0, includes `/v1/messages`. [Contribution docs](https://github.com/anthropics/anthropic-sdk-typescript/blob/e63850c48d2718df49897f5767f754b91d3d45c2/CONTRIBUTING.md) identify generated SDK code and the spec's test-server use. | Official machine-readable OpenAPI exists in the SDK repository. Reuse installed SDK types for the full API, and local Zod for consumed runtime fields. No need to generate a second client. |

## Implemented policy and limits

[Provider folders](../../lib/contracts/providers/README.md) carry raw schemas/inferred types and a machine-readable `upstream.json` describing source URLs, checked dates, reference revisions and scope. Local schemas are application-owned projections; they are not claimed to be generated official contracts. Retain only consumed fields and validate mapped application records separately. Unsupported linguistic tags remain evidence rather than fabricated canonical grammar.

The SDK dependency remains pinned at 1.16.0. The inspected mock specification is reference evidence from its own recorded commit, not verified as that release's exact generating specification. No upstream schema was silently imported, no generated client was installed and no test-spec copy was committed. The only downloaded content was public documentation/source/specification metadata; no live lyric, dictionary, morphology or paid AI request was needed.

Absence findings are limited to inspected official docs/repository trees; they do not establish that no private or unpublished specification exists. Recheck when upgrading a provider or introducing code generation. No automatic schema refresh is scheduled.
