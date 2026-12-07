-- One-row hash of the last published learner data; lets browsers refresh stale cached songs.
CREATE TABLE "LearnerDataVersion" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "version" TEXT NOT NULL,
    CONSTRAINT "LearnerDataVersion_pkey" PRIMARY KEY ("id")
);
