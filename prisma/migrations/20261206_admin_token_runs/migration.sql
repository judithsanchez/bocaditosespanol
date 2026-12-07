CREATE TABLE "AdminTokenRun" (
 "id" UUID NOT NULL PRIMARY KEY,
 "sourceRevisionId" UUID NOT NULL REFERENCES "AdminLyricRevision"("id"),
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "snapshot" JSONB NOT NULL
);
CREATE INDEX "AdminTokenRun_sourceRevisionId_createdAt_idx" ON "AdminTokenRun"("sourceRevisionId", "createdAt");
