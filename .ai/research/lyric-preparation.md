---
status: complete
created: 2026-12-03
last_checked: 2026-12-03
---

# Lyric preparation before AI

Scope: selected [LRCLIB record 25101990](https://lrclib.net/tracks/25101990), Pedro Navajas, Ruben Blades, Lo Mejor De La Salsa 65 Hits. Investigate the user's orthographic cases and implement conservative preparation. Related [task](../tasks/pedro-navajas-preparation.md), [runtime guide](../../lib/pipelines/song/README.md) and [earlier morphology comparison](spanish-morphology-tools.md).

## Source check

The live response had duration 441.066667 seconds and no word timing. Plain text had 96 physical lines versus 83 after stripping synced timestamps; the nonempty line sequences were identical. Prefer plain text for this trial because it preserves blank-line grouping and needs no timing extraction. Full text was fetched once and kept in process memory, passed to a pinned-Node child through stdin, then released. No lyrics, excerpt fixtures, ordered token lists or source positions were written to disk or notes.

Under Node 20.19.0, baseline Intl preparation produced 680 word-like occurrences and 76 mechanical sentence units. Apostrophe and trailing-hyphen marks were absent from target-word surfaces, allowing truncated forms to look like ordinary dictionary words. Parenthetical content and English were tokenized without identifying their roles/languages. This was segmentation, not grammatical classification.

## Candidate analyzer probe

One anonymous request to [Apertium APy](https://wiki.apertium.org/wiki/Apertium-apy), `/analyze`, Spanish morphology mode, used only the short examples supplied by the user. No full song or private content was sent. The public beta returned HTTP 200; model version is unpinned, and this is not an integrated production step.

| Case | Observed result and limitation |
| --- | --- |
| English count-in | All four words unknown to the Spanish analyzer; unknown does not establish language |
| Nonverbal parenthetical sound | Unknown; brackets have separate punctuation tags, not a nonverbal classification |
| Reduced preposition with apostrophe | Base spelling unknown; following infinitive recognized; no supported expansion supplied |
| Leading-apostrophe form | Analyzer returned an article analysis for the unmarked base; this does not establish the elided material |
| Numeric form | Numeral tag; no contextual referent inferred |
| Truncated form resembling an ordinary noun/verb | Analyzer stripped the marker and offered ordinary noun/verb alternatives, demonstrating a false-certainty risk |
| Other shortened ending | Unknown; no expansion established |

Therefore analyzer results must be reconciled with original spans/orthography before acceptance. A recognized unmarked substring is insufficient evidence for a marked form. UniMorph/generators remain lookup/generation candidates; they were not rerun here. No language detector, contextual parser or grammar-topic recognizer was evaluated. No linguistic interpretation was accepted merely because a tool returned a tag.

## Implemented preparation and observed outcome

The pure LRCLIB adapter prefers plain text and offers an LRC text fallback. Whole-source tokenization preserves marked forms, flags numeric and parenthetical material, and retains original offsets. Explicit reviewed foreign/vocal spans enforce D46 while all source text remains visible. No English whitelist, vocal blacklist, automatic word completion or semantic numeral rule was introduced.

The selected song prepared successfully: 680 occurrences, 76 mechanical sentence units, 21 blank-line passage blocks, 650 occurrences after equivalent-block counting, and 29 marked/numeric occurrences. The reviewed English count-in and one vocalization covered five display-only occurrences. With an explicitly empty replacement-schema dictionary, 268 unique forms remain unresolved; this is a cold-start planning check, not a measured analyzer failure rate or actual complete dictionary audit. Topic recognition, English meanings and coherent lesson readiness remain pending.

Seventy inline checks cover source selection, marker/quote distinctions, original spans, multi-timestamp fallback ordering, CRLF blocks, display-only routing, homograph isolation, batching and final word availability. All 103 prior non-AI checks passed. Existing regression failures remain unchanged (26 tests pass/seven fail, 29 type diagnostics). A CRLF separator backtracking issue found during review was fixed and specifically checked.

## Remaining decisions

Automatic language/vocal classification, contextual expansion of marked forms, expression recognition and coherent excerpt boundaries still need evaluated rules/tools. Neither a newline nor a pair of parentheses settles a linguistic unit. The current counting denominator still includes display-only words; D46 changes enrichment routing only. D45 defers timing alignment. Revisit on recognizer selection or additional recording/orthographic samples.
