# Apertium Spanish and APy

Checked 2026-12-01. **Candidate, not integrated.** See the [comparison](../../research/spanish-morphology-tools.md) and [investigation task](../../tasks/grammar-tool-investigation.md).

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

## Limits and storage

No published numerical quota or uptime commitment was verified. Anonymous access does not imply unlimited traffic. Prefer a local engine or imported mappings if selected; public beta should not be a mandatory dependency for every activity.

The Spanish data repository's [COPYING](https://github.com/apertium/apertium-spa/blob/master/COPYING) contains GPL version 2. Check exact engine, data and APy release licenses separately before redistribution; this investigation does not settle obligations for a derived database. Store normalized analyses with source/version, not a claim of exhaustive correctness.

**Verdict:** strongest executed broad analyzer candidate, with a concrete voseo coverage gap. Local deployment, dialect coverage and tag mapping remain unverified.
