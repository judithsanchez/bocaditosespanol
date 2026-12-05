# Persistence boundary

- [batch.ts](batch.ts): validated source-free entries, evidence and recovery proposals; inferred `DictionaryBatch`.
- [recovery-proposal.ts](recovery-proposal.ts): AI spelling hypotheses retained as candidates with a context digest, never accepted aliases by implication.
- Existing [dictionary writes](../dictionary/write.ts) and [grammar](../grammar/grammar.ts) supply canonical fields.

The importer explicitly rejects unsupported nested mutations rather than dropping them. Runtime writer/read adapter: [database](../../database/README.md). Prisma-generated models describe stored relations; Zod validates linguistic JSON and cross-record invariants.
