-- Owner-assigned song bands and ELELex-derived word levels. Additive and nullable.
CREATE TYPE "LevelBand" AS ENUM ('A', 'B', 'C');
CREATE TYPE "VocabularyLevel" AS ENUM ('A1', 'A2', 'B1', 'B2', 'C1');
ALTER TABLE "Song" ADD COLUMN "level" "LevelBand";
ALTER TABLE "DictionaryEntry" ADD COLUMN "level" "VocabularyLevel";
