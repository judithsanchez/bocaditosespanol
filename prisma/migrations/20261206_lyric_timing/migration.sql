CREATE TABLE "AdminLyricTiming" (
 "sourceRevisionId" UUID NOT NULL PRIMARY KEY,
 "snapshot" JSONB NOT NULL,
 CONSTRAINT "AdminLyricTiming_sourceRevisionId_fkey" FOREIGN KEY ("sourceRevisionId") REFERENCES "AdminLyricRevision"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
