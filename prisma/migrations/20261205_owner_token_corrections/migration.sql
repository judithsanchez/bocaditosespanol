CREATE TABLE "AdminTokenCorrection" (
 "id" UUID NOT NULL PRIMARY KEY,
 "sourceDigest" TEXT NOT NULL,
 "sourceStart" INTEGER NOT NULL,
 "sourceEnd" INTEGER NOT NULL,
 "form" TEXT NOT NULL,
 "action" TEXT NOT NULL,
 "targetForm" TEXT,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "AdminTokenCorrection_action_check" CHECK (
  ("action" = 'FOREIGN_LANGUAGE' AND "targetForm" IS NULL) OR
  ("action" = 'CONTEXTUAL_COMPLETION' AND "targetForm" IS NOT NULL)
 ),
 CONSTRAINT "AdminTokenCorrection_span_check" CHECK ("sourceStart" >= 0 AND "sourceEnd" > "sourceStart")
);
CREATE UNIQUE INDEX "AdminTokenCorrection_sourceDigest_sourceStart_sourceEnd_key"
 ON "AdminTokenCorrection"("sourceDigest", "sourceStart", "sourceEnd");
