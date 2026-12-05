# UniMorph Spanish

2026-12-04: **Integrated for development candidate analysis**, not selected as a complete production grammar source. See [runtime setup, actual coverage and limits](../../../lib/linguistics/README.md). The investigation below was checked 2026-12-01. See the [comparison](../../research/spanish-morphology-tools.md) and [investigation task](../../tasks/grammar-tool-investigation.md).

## Access and capabilities

The public [Spanish repository](https://github.com/unimorph/spa) provides tab-separated lemma, written form and grammatical-feature records. Download without an API key, then build local indexes in either direction. It requires no generative-AI tokens or per-word network requests. It is a finite dataset, not a contextual disambiguator or universal generator.

The [README](https://github.com/unimorph/spa/blob/master/README.md) reports Wiktionary as source and CC BY-SA 3.0 licensing. Preserve source/license attribution and assess derived-database distribution requirements before importing. Code licenses from other tools do not replace dataset terms.

## Executed checks

Streamed the approximately 50 MB `spa` file once, checked three-column structure, counted records and retained only a small observation summary outside the repository. No bulk import or production data change.

| Measurement | Observed |
| --- | --- |
| Form-analysis rows | 1,196,245 |
| Distinct lemma strings across parts of speech | 65,059 |
| Verb / noun / adjective rows | 1,048,576 / 107,392 / 40,277 |
| Malformed three-column rows | 0 |

Snapshot SHA-256: `7a165d4b44eb078d23964f3eee3813f5140c5df0ffab0143c806c562e67f8771`. Counts are records, not unique written forms or validated dictionary senses. Shared spelling across parts of speech explains why distinct strings differ from summing README lemma categories.

`hablemos` linked to `hablar` with subjunctive/imperative analyses; `fui` to `ser` and `ir`; `hablamos` to present/preterite; `casas` to `casa` and `casar`; `rápidas` to `rápido`. `hablás` was present, but **`tenés`, `dámelo` and `rápidamente` were absent** from this file. `vámonos` and `irse` had clitic-related records; these need careful interpretation rather than assuming complete segmentation. The invented control was absent.

## Limits and recommendation

The scan checks formatting and a few examples, not linguistic correctness. This file covers verbs, nouns and adjectives; no adverb inventory was observed. Native tags do not consistently make every regional distinction explicit. A missing record means unsupported by this snapshot, not an invalid Spanish word.

**Verdict:** promising first source for a local reverse index and bulk grammar backfill. Normalize, deduplicate and retain provenance; review coverage and licensing before adoption. No hosted service quota applies to local lookups; download bandwidth and local storage still cost resources. Recheck snapshot changes before import.
