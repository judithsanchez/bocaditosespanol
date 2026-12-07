-- Apply only after a learner build without EnglishComparison reads is deployed.
-- Drops the never-populated comparison tables and the always-PENDING ENGLISH_COMPARISONS stage rows.
DROP TABLE "_ComparisonEvidence";
DROP TABLE "EnglishComparison";

DELETE FROM "EntryEnrichment" WHERE "stage" = 'ENGLISH_COMPARISONS';
CREATE TYPE "EnrichmentStage_new" AS ENUM ('MORPHOLOGY', 'MEANINGS', 'USAGE');
ALTER TABLE "EntryEnrichment" ALTER COLUMN "stage" TYPE "EnrichmentStage_new" USING ("stage"::text::"EnrichmentStage_new");
DROP TYPE "EnrichmentStage";
ALTER TYPE "EnrichmentStage_new" RENAME TO "EnrichmentStage";
