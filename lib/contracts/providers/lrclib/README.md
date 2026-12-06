# lrclib contracts

The base record uses id, instrumental, plainLyrics and syncedLyrics. The catalogue-record projection also requires trackName and artistName. Other metadata is stripped. Documentation and source-tree checks do not prove that no specification exists elsewhere.

[Upstream contract and provenance](upstream.json) · [All providers](../README.md)

- [raw/](raw/README.md)

| File | Schema / export | Type |
| --- | --- | --- |

[song-metadata.ts](raw/song-metadata.ts) validates the provider title and display artist credit.

[search-record.ts](raw/search-record.ts) is the metadata-only v2 search projection: ID, title, artist, album, duration, instrumental and plain/synced availability. Extra fields are stripped. Official [LRCLIB documentation](https://lrclib.net/docs.txt), checked 2026-12-05, labels v2 beta; live search validated this projection. Schema drift fails visibly rather than falling back to full-lyric search.
