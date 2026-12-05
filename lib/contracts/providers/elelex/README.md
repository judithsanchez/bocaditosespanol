# ELELex provider contract

Verified 2026-12-04. Public Spanish receptive-vocabulary TSV, locally pinned by SHA-256. No OpenAPI applies to this dataset.

- [Upstream manifest](upstream.json): source, hash, documentation and CC BY-NC-SA 4.0 attribution.
- [Raw row](raw/row.ts): exact 14-column header/order; quoted cells; finite nonnegative frequencies; safe integer document counts; missing values rejected.
- [Application evidence](../../vocabulary/README.md): typed measurements, source availability, parsing diagnostics and separate future AI estimates.
- [Adapter](../../../linguistics/ElelexService.ts): verifies checksum, parses once per service, and performs local lemma/POS lookups.
- [POS map](../../../linguistics/elelex-tags.ts): allowlisted single-category FreeLing tags. Mixed/malformed/unconfirmed labels remain excluded diagnostics. The official simplified-YAML link returned HTTP 404; the FreeLing manual and observed single-category tags support this conservative map.

Run `npm run setup:vocabulary` to install the pinned public file under ignored `logs/vocabulary/`. Existing mismatched data is never replaced. Attribution is written alongside it. The owner confirms the project is noncommercial. No automatic refresh, network request during lookup, paid AI, song-data storage or frequency-to-level conversion occurs.

Native rows stay separate even when they share lemma/POS; they are not summed or interpreted as different senses. A missing match does not mean rare/advanced. The source covers A1–C1, not C2, and may contain annotation errors. Index identity is lowercase NFC without accent stripping or compatibility normalization.
