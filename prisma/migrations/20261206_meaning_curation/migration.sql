-- Reversible owner deletions retain stable import identities and provenance.
ALTER TABLE "Sense" ADD COLUMN "deletedAt" TIMESTAMP(3);
ALTER TABLE "SenseTranslation" ADD COLUMN "deletedAt" TIMESTAMP(3);
