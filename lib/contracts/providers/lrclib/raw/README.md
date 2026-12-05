# lrclib/raw contracts

The base record uses id, instrumental, plainLyrics and syncedLyrics. The catalogue-record extension also requires trackName and artistName for catalogue imports. Other metadata is stripped. Documentation and source-tree checks do not prove that no specification exists elsewhere.

[Upstream contract and provenance](../upstream.json) · [All providers](../../README.md)

| File | Schema / export | Type |
| --- | --- | --- |
| [record.ts](record.ts) | `recordSchema` | `Record` |

| [catalogue-record.ts](catalogue-record.ts) | `catalogueRecordSchema` | `CatalogueRecord` |

[song-metadata.ts](song-metadata.ts) defines the source metadata projection.
