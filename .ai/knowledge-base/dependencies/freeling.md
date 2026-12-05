# FreeLing

Checked 2026-12-01. **Documentation-only candidate; not installed or integrated.** See the [comparison](../../research/spanish-morphology-tools.md) and [investigation task](../../tasks/grammar-tool-investigation.md).

## Access and capabilities

The [official overview](https://nlp.lsi.upc.edu/freeling/node/1) describes a C++ linguistic analyzer with Spanish support and JSON/XML/CoNLL output. Local use requires no hosted account, API key or generative-AI token billing. This is a native tool/service integration, with installation, CPU and memory costs; no free hosted production API was verified.

The [dictionary module](https://freeling-user-manual.readthedocs.io/en/latest/modules/dictionary/) maps forms to lemma/POS analyses and supports affix handling, contractions and clitics. Optional inverse lookup retrieves known forms for a lemma/POS pair. Inverse dictionary lookup is not proof that arbitrary complete paradigms can be generated. Broader analysis/disambiguation stages are separate from dictionary enumeration.

## Limits and storage

The official project identifies AGPL licensing. Review the chosen code/data release and deployment obligations before adoption. No source build, runtime accuracy check, local benchmark or distribution analysis was performed. There is no external API quota for local execution; concurrency and memory need measuring.

**Verdict:** substantial alternative to Apertium when broader linguistic processing is useful. More integration work than a data import or npm library. Keep as an evaluated documentation candidate; do not claim it resolved the sampled forms. Any imported analyses would require provenance and native-tag mapping just like other sources.
