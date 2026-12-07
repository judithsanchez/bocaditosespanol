-- Owner acceptance of NEEDS_REVIEW admin translation runs (admin-only, local data).
CREATE TABLE "AdminTranslationAcceptance" (
    "runId" UUID NOT NULL,
    "acceptedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AdminTranslationAcceptance_pkey" PRIMARY KEY ("runId")
);
ALTER TABLE "AdminTranslationAcceptance" ADD CONSTRAINT "AdminTranslationAcceptance_runId_fkey" FOREIGN KEY ("runId") REFERENCES "AdminTranslationRun"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- One published learner song activity per song, written by sync:learner.
CREATE TABLE "LearnerSongActivity" (
    "songId" UUID NOT NULL,
    "activity" JSONB NOT NULL,
    CONSTRAINT "LearnerSongActivity_pkey" PRIMARY KEY ("songId")
);
