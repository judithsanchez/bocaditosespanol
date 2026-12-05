# Evidence-based clarification counts

Status: done. 2026-12-05. Working on master; no new commit/push requested.

Replace the empty-accepted-dictionary diagnostic with a transient reconciled report from accepted dictionary, Apertium/UniMorph and exact Kaikki lemma/POS glosses. Share it with planner and inspector. Distinguish required lexical gaps, context alternatives, mapping/marked-form review, provider failures and incomplete checks. Do not accept/persist evidence automatically. Unknown optional grammar and multiple glosses alone do not schedule AI. Counts can overlap; no exhaustive error detector is claimed.

Implemented contracts, reconciliation, planner integration and clickable inspector filters. Typecheck/structural checks passed on first implementation. Live song reload underway; final runtime verification pending. No tests or AI calls.

Verified live: 203 forms have the lexical minimum, 48 missing-required forms, 358 contextual occurrences, 17 review forms, zero failed-provider forms and zero unchecked forms. Missing-required filter displayed exactly 48 cards; source evidence load returned 654 entries. Counts overlap and are conservative: unresolved form-reference chains and incompatible POS labels do not borrow glosses automatically. Typecheck, format, structural and JS syntax checks passed. No tests, AI, commit or push.

UI follow-up 2026-12-05: removed Search in selector and oversized diagnostic filters. Default AI clarification candidates view uses the deduplicated union of missing-required, context-selection and review reasons. Live result: 162 written forms / 431 occurrences; 65 lexical/review forms and 128 context forms overlap. Compact cards show reasons and highlighted sentence context, with full details in a modal. Flow diagram moved after results. Verified search for desafina'o, details modal and cleared search; no AI execution.
