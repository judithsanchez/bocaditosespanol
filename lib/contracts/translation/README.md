# Sentence translation contracts

- [input.ts](input.ts): temporary requested sentences and adjacent context.
- [review-flag.ts](review-flag.ts): bounded uncertainty codes and explanation.
- [sentence-result.ts](sentence-result.ts): contextual/literal translations, nullable useful `contextExplanation`, and flags.
- [output.ts](output.ts): structured response envelope.

All types are inferred. These schemas use zod/v4 exported by the already-installed Zod package, required by the official Anthropic SDK helper. API-native output_config.format is built from the output schema. [Semantic validation](../../translation/validate-output.ts) checks exact sentence coverage/order and flags missing translations. Schema/prompt version 2 adds the explanation; browser-cache version 2 rejects earlier incomplete envelopes.


## Audience and storage contracts — 2026-12-05

- [run-metadata.ts](run-metadata.ts): inferred run provenance and optional usage/cost.
- [admin-source.ts](admin-source.ts): immutable full lyrics with ordered sentence spans.
- [admin-run.ts](admin-run.ts): separate headless subscription runs, complete/review/failed outcomes.
- [user-result.ts](user-result.ts): API-only excerpt response; rejects admin source/history fields.
- [user-cache.ts](user-cache.ts): browser cache envelope with explicit expiry, no selected default TTL.
- [Boundary functions](../../translation/boundaries.ts): cross-record validation, strict user projection and cache parsing/expiry.

[Prisma design](../../../docs/design/song-model/schema.prisma) adds AdminLyricRevision and AdminTranslationRun. No learner translation table. JSON fields require these Zod validators before writes. Server authentication/access control is still required; an audience discriminator is not authorization. The [admin-only CLI](../../../tools/admin-translation/README.md) now writes validated source revisions and run snapshots through the [repository](../../database/AdminTranslationRepository.ts). Prisma migrations/client and append-only triggers are installed locally. No user API endpoint, localStorage adapter or deployed admin endpoint is implemented.
