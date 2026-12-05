# conjugator (TypeScript)

Checked 2026-12-01, npm version **2.1.0**. **Candidate, not integrated.** See the [comparison](../../research/spanish-morphology-tools.md) and [investigation task](../../tasks/grammar-tool-investigation.md).

## Access and interface

[conjugator](https://github.com/ehoogerbeets/conjugator/blob/main/README.md) is an ESM Spanish verb generator with TypeScript types, Node 18+ support and Apache-2.0 package metadata. `conjugateVerb` returns a paradigm; `inflect` selects features. No account, API key, token billing or hosted quota; local CPU/storage remain costs. It does not document arbitrary-form reverse analysis or noun/adjective morphology.

## Executed checks

Read anonymous [npm metadata](https://registry.npmjs.org/conjugator/latest), downloaded its declared archive, verified registry SHA-512 integrity and extracted it into temporary research storage. No npm installation, lifecycle scripts, repository dependencies or lockfile changes. Executed its ESM functions with Node 20.19.0 under process-level network denial.

- Seven ordinary feature selections produced expected `hablemos`, present/preterite `hablamos`, `fui` for both `ser` and `ir`, `tengo`, and `hablé`.
- Four paradigms produced 382 distinct output strings, including phrases and decorated strings, **not 382 unique single-word forms**. A reverse index preserved `fui`/`hablamos` ambiguity within those known lemmas only.
- Paradigm imperative output contains punctuation, e.g. `¡Hablemos!`; `inflect` with `verbOnly: true` yielded plain `hablemos`. Blind string indexing would lose matches or confuse phrase forms with words.
- Regional `rioplatense` and `centroamericano` options yielded `hablás` for informal second-person singular present. For `tener`, the same options yielded **`tienes`, not `tenés`** in this version/sample. Regional completeness is not established.
- Invented `xyzqzar` produced `xyzqzo`: regular-rule output is not evidence that a lexical entry exists.

## Limits and recommendation

A generator requires a validated infinitive. Reverse lookup needs an index seeded from an independently supported lemma inventory; generating forms for arbitrary guesses can manufacture dictionary content. Separate single-word inflections, negative commands and compound tenses; retain each coherent feature bundle. Pin engine version and regional configuration in provenance.

**Verdict:** convenient TypeScript supplement for known verbs, not sufficient as the sole canonicalizer. Investigate the observed irregular voseo behavior before relying on regional coverage. Apache-2.0 metadata does not establish licensing of external seed datasets. No full accuracy, throughput or memory evaluation was performed.
