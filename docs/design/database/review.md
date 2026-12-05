# Final proposal review

**D39–D44 alignment — 2026-12-02:** schema/contracts and charts now represent independent topic results, word availability from supported English meanings + POS, isolated word failures and advance catalogue versus on-demand lesson preparation. [Validation evidence](../../../.ai/tasks/backend-contract-alignment.md). Earlier D01–D37 checks below remain historical evidence; no runtime integration is claimed.

Reviewed 2026-12-02 against schema baseline `e64175a`, accepted decisions D01–D36 and the user's D37 answer. [Atlas guide](README.md).

## Remaining product question: resolved

**D37 accepted:** when a word's meaning is understood but canonical identity or grammatical category remains uncertain, keep the uncertain word analysis temporary. Do not create a provisional dictionary entry or persistent word/sense/song link from that uncertainty. A structural guess is not independent accepted lexical evidence.

The existing DictionaryEntry identity requires a supported lemma and closed-enum POS. The temporary occurrence result already permits UNRESOLVED/UNSUPPORTED without a selected dictionary analysis, so this decision does not require a new persistent table or an UNKNOWN dictionary POS. Supported sentence translations remain available under the existing readiness rules; unperformed/failed required analysis must not be mislabeled as completed uncertainty. Unknown word identity must not manufacture a word link merely to fill a response.

No additional current-scope product question was found in this review. Previously settled decisions about meanings, forms, local storage, accents, grammar display, counts/rates, artists and owner adjustments remain unchanged.

## Completion boundaries

| Area | Status | Evidence or remaining work |
| --- | --- | --- |
| Current-iteration domain and retention decisions | Complete | D01–D44 with superseded rules identified; UI/curriculum and operational choices remain deferred. |
| Concrete persistence fields and relationships | Draft complete | 23 named Prisma models, source-free records and declared uniqueness/FKs. The schema is not an applied migration. |
| Zod and frontend contracts | Draft complete | Separate write/proposal/activity/preparation/response contracts; word readiness is distinct from complete enrichment. |
| Formal diagram documentation | Complete and verified | Two overview charts, five ER diagrams and four sequence diagrams, now paired with seven example charts and four narrated walkthroughs. |
| Morphology provider and native-feature mapping | Implementation decision | Compare the already investigated tools against supported forms, dialect coverage and license requirements; no provider selected by this review. |
| Canonical/sense reconciliation and evidence acceptance | Implementation specification | Define deterministic adapter policies for collisions, homographs and competing evidence. Do not blindly trust AI output or introduce a manual approval gate. |
| Counting implementation | Not implemented | Specify passage segmentation and evaluate all 69 predicates. Same numerator/denominator material; full-song contextual inspection; no persisted passage hashes/positions. |
| Database enforcement | Not implemented | Migrations, row CHECKs, transaction writers, field-specific owner updates and concurrency handling. Prisma validation alone does not enforce all these rules. |
| Runtime and delivery | Not implemented | Pin dependencies, configure a database, integrate providers, validate readiness/retention and perform end-to-end checks before release. |
| Expressions, refresh/history optimization and feedback | Deferred | D10/D18: preserve the historical notes without bringing their workflows into this iteration. |
| Source-excerpt browser caching policy | Separate product work | Existing narrowly permitted exception is unchanged; limits/expiry/withdrawal controls are outside this database proposal. It never authorizes durable sentence translations. |

**Are we done?** Yes for the current database proposal, concrete schema drafts and diagram specification. The atlas checks have passed. No for implementing, migrating or deploying the system. This distinction supersedes any reading of “schema complete” as “production ready.” No additional user choice is required to finish this documentation checkpoint.

## Checks for the next implementation task

Preserve all existing enrichments and the original sentence/target context. Treat provider failure separately from completed uncertainty. Verify model/region/source identifiers and accepted-only lookup. Publish related records atomically, retain owner exclusions, reject source-bearing writes, and redact logs/errors. Evaluate linguistic outcomes and cost/latency separately from structural schema checks. These are engineering acceptance criteria, not new product questions.
