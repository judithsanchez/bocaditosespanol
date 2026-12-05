# apertium contracts

Raw two-string analysis tuples. Batch coverage, inserted separators and native tag parsing are application checks. Public-beta model version is not exposed; repository revision is reference evidence, not a server pin.

[Upstream contract and provenance](upstream.json) · [All providers](../README.md)

- [raw/](raw/README.md)

| File | Schema / export | Type |
| --- | --- | --- |

[Reviewed tag inventory](tags.ts) validates recognized Spanish tags separately from the raw transport. Unrecognized tags remain visible for review; they do not reject otherwise useful source evidence.

[Documented tag-to-field mapping](tag-mapping.md) records meanings, special cases and deliberate exclusions.
