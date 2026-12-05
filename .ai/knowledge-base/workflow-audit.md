# Whole-song automation audit

Verified 2026-12-05 against live inspector/followup snapshots and current source. This is an audit, not implemented remediation. No new AI requests or accepted writes.

## Verdict

Working stages exist; an unattended, resumable whole-song processing workflow does not. A Run action should eventually produce ready entries plus explicit unresolved/retry items, never a guarantee that all linguistic claims are correct.

## Coverage evidence

- Original song report: 262 eligible forms, 203 minimum-ready and 59 not minimum-ready. 40 forms have provider-retry flags and six have unchecked flags; categories overlap and some already have meanings.
- Removing the 18 separately recovered forms leaves 41 original forms failing the current strict all-alternatives completeness rule. These are not 41 AI requests.
- Of those 41, 14 have neither a meaning-bearing candidate nor a fully meaning-bearing decomposition: tienen, al, hay, muy, tiene, guardarlo, 38, smith, sala-, peor, na-, termina, abuelita, camara-. This is a diagnostic partition, not an authoritative final readiness rule.
- Frozen combined followup: 393 lemma/POS identities, 34 lacking source meanings; two have unaccepted AI proposals, leaving 32 without meanings in that snapshot. This counts identities, not written forms; it omits unidentified forms and must not be used as a whole-song completion count.
- Recovered batch still has a failed cuidado lookup. Names/vocalizations need no ordinary dictionary meanings. No final merged report applies all recovery decisions and AI proposals to the original occurrences.
- Snapshots differ in time and processing stage. Do not sum their counts or present either as accepted database coverage.

## Blocking findings

1. **Useful source evidence is discarded.** `clarification.ts` and `review-projection.ts` retain only LEXICAL_GLOSS senses. Live Kaikki has reference glosses for muy (very), peor (worse/worst), lo (pronoun), hay (haber) and abuelito (diminutive). Resolve typed relationships and preserve supported semantic information; do not blindly copy all inflection prose into translations or send these to AI as empty entries.
2. **Source-native artifacts enter lexical identities.** Live candidates include `_prefix_re_correr`, `_prefix_re_volver` and `dirección_postal`. Normalize/interpret source structure before lexical planning. POS mismatches and secondary readings need mapping review, not automatic invented definitions.
3. **Readiness conflates different questions.** `reconcileClarification` fails a form if any candidate/component lacks meanings; one marginal alternative can keep a well-supported form incomplete. Separate usable lexical coverage, completeness of alternatives, occurrence interpretation, and source failures. Do not discard real alternatives merely to improve the count.
4. **Retries do not drive the workflow.** Kaikki expires failed cache entries after a delay, but retries require another lookup invocation. Apertium failed results remain cached until clear. Identity planning excludes PROVIDER_RETRY/NOT_CHECKED; no coordinator revisits those queues. Marked trailing-hyphen forms remain excluded as unchecked.
5. **Recovery is not reconciled back into song state.** `followup.ts` requires live servers on 4318/4323, uses fresh providers, and displays separate proposals. It replaces duplicate baseline identities with recovered snapshots even when poorer; merge must retain prior successful evidence. Targeted checks select recovered identities only, missing other song gaps.
6. **Scaffold and preview differ.** `runLexicalAi` relies on host callbacks for combined snapshots and has no production caller; only the three-token preview invokes it. It defaults to broad review, does not carry vocabulary evidence in its snapshot, and returns proposals without recomputing accepted song readiness. Current broad prompt still asks for estimates; owner now prefers measured frequency or unknown. That policy change is not implemented.
7. **No durable acceptance or resume.** Preview has empty accepted dictionary and explicitly writes zero entries. No acceptance/reconciliation writer, durable reviewed identities, per-stage checkpoints or automatic model selection. Proper-name/common-sense separation must survive acceptance.
8. **New-song routing still needs work.** Foreign/vocal exclusion uses reviewed ranges hardcoded for the selected song; no general language routing classifier exists. Current successful sample is not proof another song runs unattended.

## Recommended implementation order

1. Fix provider mapping/reference resolution and evidence-preserving merge; establish explicit readiness states.
2. Add bounded transient retries and deterministic handling of invalid/unsupported lookup forms.
3. Connect one coordinator: ordinary enrichment → unresolved identity AI → ordinary enrichment → genuine required lexical gaps only → optional final lookup → reconcile → final whole-song report.
4. Persist accepted reusable identities, relations and reviewed state; make reruns idempotent and resume failed stages.
5. Expose one Run action and a concise exception queue. Keep optional broad sense discovery separate. Frequency absence does not block readiness or trigger AI.

## Evidence

- [Clarification](../../lib/pipelines/song/clarification.ts)
- [Review projection](../../lib/pipelines/lexical-ai/review-projection.ts)
- [Planning](../../lib/pipelines/lexical-ai/planning.ts)
- [Workflow scaffold](../../lib/pipelines/lexical-ai/workflow.ts)
- [Followup harness](../../tools/lexical-ai/followup.ts)
- [Kaikki cache](../../lib/linguistics/KaikkiDictionaryService.ts)
- [Morphology cache](../../lib/linguistics/MorphologyService.ts)
- [Inspector routing](../../tools/song-inspector/prepare.ts)
- [Audit task](../tasks/whole-song-workflow-audit.md)
