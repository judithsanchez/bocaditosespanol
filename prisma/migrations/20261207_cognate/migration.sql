-- One cognate flag per dictionary word replaces the never-populated per-meaning English comparisons.
-- Drops only empty comparison tables and the always-PENDING ENGLISH_COMPARISONS stage rows.
CREATE TYPE "Cognate" AS ENUM ('COGNATE', 'FALSE_FRIEND', 'NONE');
ALTER TABLE "DictionaryEntry" ADD COLUMN "cognate" "Cognate";

DROP TABLE "_ComparisonEvidence";
DROP TABLE "EnglishComparison";

DELETE FROM "EntryEnrichment" WHERE "stage" = 'ENGLISH_COMPARISONS';
CREATE TYPE "EnrichmentStage_new" AS ENUM ('MORPHOLOGY', 'MEANINGS', 'USAGE');
ALTER TABLE "EntryEnrichment" ALTER COLUMN "stage" TYPE "EnrichmentStage_new" USING ("stage"::text::"EnrichmentStage_new");
DROP TYPE "EnrichmentStage";
ALTER TYPE "EnrichmentStage_new" RENAME TO "EnrichmentStage";
