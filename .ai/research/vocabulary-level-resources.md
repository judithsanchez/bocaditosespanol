---
status: complete
created: 2026-12-04
last_checked: 2026-12-04
---

# Vocabulary-level resources

Scoped inspection for the [word-level estimate proposal](../knowledge-base/word-level-estimates.md). Research complete to the checks below; [ELELex integration](../tasks/vocabulary-evidence-integration.md) now supplies measurements. Calibration, English proxies and AI execution remain pending.

## Sources checked 2026-12-04

| Source | Findings | Limits |
| --- | --- | --- |
| [ELELex download](https://cental.uclouvain.be/cefrlex/elelex/download/) | Spanish receptive vocabulary; A1–C1; advertised 14,290 entries. | CC BY-NC-SA 4.0; no C2. |
| [Actual ELELex TSV](https://cental.uclouvain.be/cefrlex/static/resources/es/ELELex.tsv) | Fetched and parsed in memory: 1,442,791 bytes, 14,290 rows; word/tag, five level frequencies, overall frequency, level/overall document counts. | No sense IDs, definitions or assigned level. Last-Modified header reported 2020-12-04; not proof of corpus freshness. No file retained. |
| [CEFRLex methodology](https://cental.uclouvain.be/cefrlex/) and [research paper](https://aclanthology.org/2020.lrec-1.43.pdf) | Normalized frequencies per million words, adjusted for dispersion across learning materials. | Not percentages or level probabilities. First observed level and peak frequency are different signals; sparse observations require caution. |
| [EFLLex download](https://cental.uclouvain.be/cefrlex/efllex/download/) | English counterpart; page advertises 15,280 entries, A1–C1, including multiword expressions. | Only slightly larger; CC BY-NC-SA 4.0. File not inspected in this investigation. |
| [English Vocabulary Profile guide](https://www.englishprofile.org/images/pdf/evp%20user%20guide.pdf) | A1–C2 information for individual meanings and phrases; descriptive learner evidence. | English levels; bulk/API access and reuse permissions not verified. |
| [Oxford 3000/5000](https://www.oxfordlearnersdictionaries.com/about/wordlists/oxford3000-5000) | Curated English words with CEFR levels; 3000 covers A1–B2, additional 2000 targets B2–C1. | Smaller curated coverage; bulk/API reuse not verified. |
| [Instituto Cervantes curriculum](https://cvc.cervantes.es/ensenanza/biblioteca_ELE/plan_curricular/indice.htm) | Spanish vocabulary/concepts and grammar inventories across A1–C2. | Teaching reference; programmatic extraction, reuse and exhaustive word coverage not verified. |

## Executed Spanish samples

`fuera` has one exact row, tagged RG (adverb), observed at every covered level, including three A1 documents. No exact verb row; `ser` and `ir` have their own entries. Their totals cannot reveal the contributions of individual conjugations. `ven` and `oscuros` were absent while `ver`, `venir` and `oscuro` were present: join morphology candidates to lemma/POS, not spelling alone.

`mujer` has separate noun and interjection rows; earliest observations A1 and B1 respectively. `puñal` appeared only in one B2 document. `gabán`, `tumbao` and `refunfuñar` had no exact entries. These checks are not a general coverage benchmark; absence does not establish advanced difficulty.

## Proposal and unresolved questions

Use Spanish evidence first. Test English translations as secondary evidence rather than assuming equivalent difficulty across languages. Preserve meaning/POS distinctions and regional/register scope. AI may provide a labeled categorical estimate, not fabricated measurements. Calibration, a broader Spanish frequency corpus, enum thresholds and source licensing/access choices remain pending in the linked proposal. The measurement-only integration below does not resolve those decisions; revisit them before implementing estimates or distribution.

## Integration verification — 2026-12-04

Rechecked the official ELELex download page, TSV and [FreeLing tag manual](https://freeling-user-manual.readthedocs.io/en/v4.0/tagsets/tagset-es/). The linked simplified tag YAML returns HTTP 404; no complete official simplified tag inventory was inferred. The explicit map only accepts supported single-category tags. Mixed/unconfirmed/malformed labels are counted instead of guessed.

The public file is pinned at SHA-256 `87a28dc6d3c5c2344883698f7bc77e259bd42212446ac2b52761a3fc8f5f26cf`. Full-file parsing found 14,290 rows, one invalid row and 21 distinct excluded tag labels. Native rows sharing lemma/POS remain separate; no aggregation into sense evidence. Actual lookups find verb entries for `ver`/`venir`, separate noun/interjection entries for `mujer`, and an adverb entry for `fuera`; `fuera` as verb and `gabán` as noun remain NOT_FOUND. These are lookup checks, not a Spanish-wide quality benchmark.

The owner confirms this project is noncommercial. Source/attribution/license metadata is preserved. No English proxy ingestion, AI estimates, calibrated commonness/level categories or C2 values are generated. [Runtime contracts](../../lib/contracts/vocabulary/README.md).

## EFLLex inspected — 2026-12-05

Official [download](https://cental.uclouvain.be/cefrlex/efllex/download/) and linked TSV verified. Actual 15,281 data rows, SHA-256 d046ce406ce1dbe23292b2d7e0a18e36c6d2f490b7e09edf3173ca8b5f019645. The website advertises 15,280. Header includes aggregate columns plus individual source-book counts; keep only aggregates. Counts are decimal strings with integral values. Whole-file validation succeeds.

Actual source example: ELELex lacks gabán/NOUN; Kaikki has separate glosses overcoat and maguari stork. EFLLex has overcoat/NN, C1 frequency 0.9086 in one document, overall frequency 0.0678. This establishes a candidate English measurement, not Spanish C1 difficulty or a contextual sense selection. [Implementation task](../tasks/english-vocabulary-fallback.md).
