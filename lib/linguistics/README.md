# Non-AI Spanish morphology

Verified 2026-12-04. `MorphologyService` supplies observed-form candidates and independent lemma paradigms to the temporary inspector. It does not select sentence meanings, publish dictionary entries, translate, detect contextual grammar topics or guarantee complete paradigms. The pure song coordinator remains provider-independent.

## Setup and use

```bash
nvm use
npm run setup:morphology
npm run inspect:song
```

Setup downloads the public UniMorph Spanish snapshot into ignored `logs/morphology/`. Revision: `b9655efb0e5ce0f99809badaa7f4e93017ab8430`; SHA-256: `7a165d4b44eb078d23964f3eee3813f5140c5df0ffab0143c806c562e67f8771`. Attribution accompanies the file: Wiktionary-derived, CC BY-SA 3.0. The local file contains public morphology data only, independent of any song. Setup verifies the checksum and refuses to replace an unexpected existing file. A missing/invalid dataset surfaces as a failed source in the inspector.

Apertium uses the anonymous public beta APy analyzer, whose model version is not exposed. Only sorted, case-folded unique standalone forms are sent, separated with checked punctuation boundaries; no sentences, song IDs or occurrence order. Each request contains at most 40 forms, runs sequentially, has a 15-second timeout and no automatic retry. This is a development integration, not a production availability commitment or a native engine installation.

## Lexical scope

Owner clarification, 2026-12-04: this pre-AI stage collects all supported lexical possibilities independently of the sentence. Do not discard alternatives because only one fits the current lyric. The adopted Kaikki enrichment collects source meanings for those entries; a contextual selection belongs to a separate later operation. “ANALYZED” means evidence exists, not that all possible readings or meanings were found.

## Staged lookup

1. Analyze each uncached eligible written form with Apertium. Preserve every mapped alternative and component; do not choose a reading by sentence context.
2. Deduplicate discovered entries by NFC/case-folded lemma **and part of speech**. Retrieve all matching UniMorph rows for each uncached entry, grouped by written form, retaining distinct configurations and unsupported native evidence. Identical source records are deduplicated.
3. Use UniMorph reverse lookup only for forms with no mapped Apertium reading (unknown, unsupported or failed). Expand every lemma discovered by this fallback too. A second local scan includes forms that occur earlier in the source file.
4. Link observed readings to shared paradigm results. Expanded forms never become additional song occurrences or automatically accepted dictionary facts.

The former dual exact-form lookup has been replaced. UniMorph is no longer a second exhaustive reading-discovery pass for forms already recognized by Apertium. This follows the approved Apertium-first flow and does not promise every possible lexical reading. A lemma key is an analysis grouping, not a final semantic entry ID.

The inspector's **Lemmas** tab searches lemma names and presents nonfinite forms above pronoun-by-tense grids for each mood. Attached-pronoun forms use the same conjugation grids, with a pronoun-feature filter. Nonfinite and source-incomplete attached forms occupy a separate grid without invented subject assignments. Formal address variants share usted/ustedes cells with third-person forms; original evidence remains accessible. Missing source features remain explicit; rows without a specified verb form get their own section. The UI-only presentation helper does not change backend normalization or certify dictionary facts. Full original tags and converted fields are available per row. **Morphology → word → Available forms for every lemma** links to the same results. Raw morphology includes both observed readings and shared paradigms.

## Output and retention

[Morphology contracts](../contracts/morphology-contracts.ts) now define strict Zod schemas and inferred TypeScript types for components, tool results, paradigms, reports and counters. The service validates adapter results before caching; the orchestration step additionally checks occurrence/eligibility coverage against the prepared source. Invalid output becomes an explicit safe failure. Original tool tags, source versions, unmapped tags and unsupported analyses remain transient. Unknown features differ from not-applicable features.

[Candidate projection](candidates.ts) explicitly selects only language, lemma, spelling, canonical grammar and programmatic provenance. It merges duplicate normalized claims while retaining distinct source evidence, preserves retrieval timestamps across cache reuse, and excludes unmapped readings/features, multi-component analyses and internal/nonlexical labels. Exclusion counts describe readings, not unique words. All raw evidence remains inspectable. A candidate is **not** an accepted dictionary record, and coverage stays PARTIAL. No human approval gate is introduced; a future automatic reconciliation/write adapter must establish identity/acceptance and satisfy the existing dictionary write contracts.

The kept fields correspond to DictionaryEntry, WrittenForm, FormAnalysis and SourceEvidence in the existing [Prisma design](../../docs/design/song-model/schema.prisma). Application IDs, homograph reconciliation, revision coverage and accepted meanings remain separate requirements; do not spread candidates into Prisma create inputs. Native clitic configurations need a dedicated canonical representation before persistence. English meanings, contextual selection and complete linguistic coverage are not established by shape validation.

| State | Meaning |
| --- | --- |
| ANALYZED | At least one mapped candidate exists; completeness/contextual correctness is not certified |
| UNKNOWN | Both sources returned no candidate |
| UNSUPPORTED | Native evidence exists but cannot be safely mapped, with no usable candidate |
| FAILED | A source failed and no usable candidate is available |
| REVIEW_MARKED_FORM | Apostrophe/truncation/other marks require interpretation; spelling is not silently repaired |
| DISPLAY_ONLY | Explicit foreign/vocal annotation excludes Spanish enrichment |

Per-source failures remain visible even when the other source provides candidates. UniMorph attached-pronoun tags are preserved as unsupported rather than incorrectly assigned to the verb subject. Its checksum-valid snapshot contains 21 empty-form records; these are excluded and counted explicitly.

The service serializes runs and caches at most 10,000 standalone form results and 1,000 lemma/POS results in process memory, including failures to prevent repeated requests after each UI change. Clear memory invalidates the cache; restarting also clears it. A subsequent run then retries sources. Source text, occurrences, morphology reports and excerpts are never written to disk. No AI client or database writer is used.

## Paradigm coverage

| State | Meaning |
| --- | --- |
| AVAILABLE | Matching lemma/POS rows exist; not a claim of exhaustive or fully normalized grammar |
| MISSING | No matching rows in this snapshot; observed Apertium evidence is retained |
| UNSUPPORTED_POS | UniMorph Spanish covers nouns, verbs and adjectives; this POS is outside that scope |
| FAILED | Dataset lookup/integrity failed; never disguised as absent lexical coverage |

`forms` retains original dataset spellings, mapped analyses and unmapped native records. Form count is distinct spellings within an entry; configuration count includes distinct normalized and unsupported native readings. Different source configurations may share the same normalized features while differing in retained native tags. Attached-pronoun rows remain visible even when safe normalization is unavailable.

## Verified results and limits

On 2026-12-04 the selected recording produced 273 unique case-folded forms: 241 with mapped candidates, 14 unknown, 13 marked and five display-only; no overall failed/unsupported forms. The expanded result contains 306 lemma/POS entries: 194 available, 22 missing, 90 unsupported POS and zero failed. Across available entries: 10,374 written forms and 14,210 configurations, including unsupported native evidence. These are coverage counts, not accuracy measurements or unique spellings across the whole dictionary.

Initial processing used seven APy batches, 15 fallback form lookups and two completed local scans. Repeat processing reused 255 observed forms and 306 lemma/POS results with zero requests/scans. New spellings pointing to an already cached lemma reuse its paradigm. Failed results are cached until clear/restart; local scan counts report completed scans.

For `ven`, Apertium retains `ver` present indicative third-person plural and `venir` imperative second-person singular. UniMorph supplies 128 written forms / 176 configurations for `ver`, and an explicit MISSING result for `venir`. No `venir` lemma rows exist in the pinned snapshot. All native tags in Apertium's returned `ven` readings are mapped; voice and regularity are unknown. Imperative tense is not applicable. `oscuro` has three forms in this snapshot; missing paradigm cells are not invented.

Full checks: **141 tests in 16 suites with network denied**, plus strict `npm run typecheck`. Synthetic cases cover ambiguity, lemma/POS identity, complete row retrieval, fallback expansion including earlier file rows, deduplication, unsupported evidence, integrity failures, routing, caching and partial failures. Browser checks verified the Lemmas tab, observed-word links, `ver` configurations and pagination. Meanings, accepted dictionary storage, supplementary generation, contextual selection and semantic topic recognition remain pending. No AI calls, new dependencies or application-data writes.

See [inspector](../../tools/song-inspector/README.md), [expansion task](../../.ai/tasks/lemma-paradigm-expansion.md), [initial integration](../../.ai/tasks/non-ai-morphology-integration.md) and [source research](../../.ai/research/spanish-morphology-tools.md).

## Boundary verification — 2026-12-04

The inspector now calls `SongOrchestrator.prepareLexicon`, which prepares the source, invokes an injected analyzer, validates source/report correspondence and returns both the transient report and source-free lexical candidates. The coordinator imports no provider/network/filesystem implementation. The service owns lexical cache lifetime; coordinator clear invalidates in-flight results, while inspector Clear memory clears service caches too.

Live reprocessing retained the existing 273-form/306-paradigm coverage, with zero failed forms/paradigms. Conservative projection produced 3,743 unaccepted candidates; exclusions: 7,453 unmapped readings, 3,286 readings with unmapped features, five multi-component readings and three internal/nonlexical labels. These counts are not an accuracy score. Repeat processing reused 255 forms and 306 paradigms with no new requests/scans. No AI calls or dictionary writes. See the [boundary task](../../.ai/tasks/morphology-contract-boundaries.md) for final checks.

## Kaikki lexical evidence

`KaikkiDictionaryService` is an adopted shared provider, invoked by the song coordinator after morphology when injected; the inspector always injects it. It receives standalone eligible forms and discovered lemmas, follows bounded form/alias references and retains every source sense separately. Selected fields are validated against `dictionary-evidence-contracts.ts`; English glosses are not automatically accepted translation equivalents. Results and request progress remain in memory, with per-word failure states and cache reuse. See the [provider note](../../.ai/knowledge-base/dependencies/kaikki.md) for transport limits and the separate raw-import backlog.
