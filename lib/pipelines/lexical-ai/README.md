# Lexical AI planning primitives

The current runnable path is the [token coordinator](../token-run/README.md). This directory provides identity planning, required-meaning planning, source projection and lookup helpers. The earlier `runLexicalAi` callback scaffold remains used only by the old standalone probe; it is not the admin entry point.

Identity recovery receives original sentence context; essential lexical gap filling receives only independent lemma/POS evidence. Both use strict structured output and semantic validation. Neither requests translations, conjugations, frequency estimates or broad enrichment. Provider failures are retries, not lexical mysteries; frequency absence is permitted.

Source/AI proposals remain distinct from production dictionary acceptance. The local runner stores reusable validated outputs privately, never global contextual aliases.
