# ELELex raw data

[row.ts](row.ts) exports the expected header, strict numeric TSV tuple and inferred `ElelexRow` type. Quoted-field decoding belongs to the adapter. Unknown POS labels are structurally valid evidence but are counted and excluded from automatic matching.

[Provider contract](../README.md).
