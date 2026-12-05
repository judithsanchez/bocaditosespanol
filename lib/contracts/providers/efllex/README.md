# EFLLex English proxy source

Official [download page](https://cental.uclouvain.be/cefrlex/efllex/download/), verified 2026-12-05. CC BY-NC-SA 4.0, CENTAL/UCLouvain; cite Dürlich and François (2018), EFLLex: A Graded Lexical Resource for Learners of English as a Foreign Language.

The pinned TSV has 15,281 data rows (the website advertises 15,280). `upstream.json` records its checksum and source. `raw/columns.ts` pins the actual header; `raw/row.ts` validates row shape/numbers. Only aggregate frequency/document measurements are mapped, not individual book columns. Content-word Penn tags are explicitly mapped; unsupported tags are excluded. No official OpenAPI contract exists for this static download.

Run `npm run setup:vocabulary`. Downloads remain ignored under logs/vocabulary. The EnglishVocabularyService wraps ELELex and considers only NOT_FOUND targets, never source failures. Whole Kaikki lexical gloss + identical POS produces an English proxy candidate with source entry/sense keys. No splitting glosses, extracting definition words, AI calls or assigned Spanish levels. A match is not a verified translation or selected contextual meaning.
