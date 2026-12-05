# unimorph contracts

Three nonblank TSV columns: lemma, form, feature bundle. Unknown feature tags remain native evidence. Dataset SHA-256 remains enforced independently of row validation.

[Upstream contract and provenance](upstream.json) · [All providers](../README.md)

- [raw/](raw/README.md)

| File | Schema / export | Type |
| --- | --- | --- |

[Reviewed tag inventory](tags.ts) validates recognized Spanish tags separately from the raw transport. Unrecognized tags remain visible for review; they do not reject otherwise useful source evidence.

[Documented tag-to-field mapping](tag-mapping.md) records meanings, special cases and deliberate exclusions.
