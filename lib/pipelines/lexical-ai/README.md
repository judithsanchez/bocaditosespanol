# Two-stage lexical AI orchestration

1. Plan identity recovery for unrecognized or marked forms after non-AI processing.
2. Validate AI-proposed forms/names; run one ordinary enrichment pass over those targets.
3. Deduplicate lemma/POS identities and review new/incomplete identities using compact lexical evidence.
4. Validate additions; optionally run one final ordinary lookup pass for newly proposed identities.

Provider failures are retries, not lexical mysteries. Multiple valid readings and missing frequency evidence do not trigger identity recovery. Round 1 uses original sentences and maps each occurrence to identity proposals. Round 2 excludes sentence context. Neither step performs translation or receives conjugation payloads.

runLexicalAi accepts provider callbacks; native Anthropic request builders are separate. Hosts supply combined original/recovered evidence and a set of completed lexical identities. Batch caps: 40 identity items, 20 review items. Two stages can mean several requests for a large song; empty stages make no call. There is no recursive AI retry.

projectReviewItems currently projects Kaikki/reconciled evidence for the prototype. Production integration must merge accepted senses and accepted variants, carry durable completion/version metadata, reconcile proposals and implement explicit acceptance. Proposed identity associations are not accepted aliases. An exception stops the run; partial-run resume is not implemented.
