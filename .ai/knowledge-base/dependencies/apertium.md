# Apertium Spanish and APy

2026-12-04: **Integrated for development candidate analysis**, not selected as a complete production grammar source. See [runtime setup, actual coverage and limits](../../../lib/linguistics/README.md). The investigation below was checked 2026-12-01. See the [comparison](../../research/spanish-morphology-tools.md) and [investigation task](../../tasks/grammar-tool-investigation.md).

## Access and capabilities

Spanish finite-state morphology supports analysis, generation and tagging. Analysis returns alternative lemma/tag combinations; tagging is a separate contextual operation. APy exposes the engine through HTTP. Local use needs no account, API key or generative-AI tokens, but requires native tooling and service resources.

The [Spanish README](https://github.com/apertium/apertium-spa/blob/master/README) lists lttoolbox, Apertium and CG dependencies. The [APy README](https://github.com/apertium/apertium-apy/blob/master/README.md) describes the Python server. The [API documentation](https://wiki.apertium.org/wiki/Apertium-apy) documents analysis/generation; installed languages differ between servers.

## Executed checks

Three anonymous requests to `https://beta.apertium.org/apy/`, with `lang=spa`, returned HTTP 200. Only standalone common/invented words were sent; no lyrics or private content.

- `analyze`, `modes=morph`: `hablemos` → `hablar` with subjunctive and imperative alternatives; `fui` → `ir` and `ser`; `casas` → noun `casa` and verb `casar`.
- `rápidas` → feminine plural adjective `rápido`; `rápidamente` remained an adverb lemma; `dámelo` split into `dar` plus clitics.
- `hablamos` preserved present/preterite alternatives. `irse` and `vámonos` split into `ir` plus pronouns. **`hablás` and `tenés` were unrecognized** by this service; the invented control was also unknown.
- `generate` produced `hablemos`, `rápidas`, `casas` from tagged lemmas. Native tags require explicit translation to our future contract.

Requests took approximately 1.05–1.34 seconds each in this single sample. This is not a benchmark or availability guarantee; model version was not exposed or pinned.

### Follow-up: classification and missing vocabulary

On 2026-12-01, a fourth anonymous request to `/apy/analyze` with `lang=spa`, `modes=morph` and eight standalone words returned HTTP 200. No sentence or private text was transmitted.

| Input | Observed analyses |
| --- | --- |
| `apretado` | `apretado` adjective masculine singular; `apretar` verbal participle masculine singular |
| `he` | `haber`, present indicative, first person singular |
| `pensado` | `pensar`, verbal participle masculine singular |
| `saoko`, `saoco` | Both marked unknown |
| `apretao`, `apretadito`, `apretaito` | All marked unknown |

This confirms that the tested analyzer supplies POS/grammar alternatives without AI, but leaves meaningful coverage gaps. The generic participle tags are not evidence of subject gender or contextual agreement; that interpretation requires the construction. No contextual tagger, compound-group recognition or alternative source was tested in this follow-up. Unknown is not a misspelling verdict. This evidence informs the [tool-first orchestration proposal](../decisions/classification-first-enrichment.md).

## Limits and storage

2026-12-03 follow-up: short user-supplied lyric edge cases were probed once. English count-in words and a vocalization were unknown; a numeral and standard infinitive were recognized. A marked truncated form was analyzed as its unmarked ordinary-word spelling. This demonstrates why original orthography must gate acceptance; no contextual reading or expansion was verified. See [probe and preparation details](../../research/lyric-preparation.md). This historical probe preceded the development integration linked above.

No published numerical quota or uptime commitment was verified. Anonymous access does not imply unlimited traffic. Prefer a local engine or imported mappings if selected; public beta should not be a mandatory dependency for every activity.

The Spanish data repository's [COPYING](https://github.com/apertium/apertium-spa/blob/master/COPYING) contains GPL version 2. Check exact engine, data and APy release licenses separately before redistribution; this investigation does not settle obligations for a derived database. Store normalized analyses with source/version, not a claim of exhaustive correctness.

**Verdict:** strongest executed broad analyzer candidate, with a concrete voseo coverage gap. Local deployment, dialect coverage and tag mapping remain unverified.
