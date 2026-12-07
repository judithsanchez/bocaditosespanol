CREATE TABLE "LearnerTranslationBudget" (
 "month" TEXT PRIMARY KEY,
 "reservedMicros" INTEGER NOT NULL DEFAULT 0 CHECK ("reservedMicros" >= 0)
);
CREATE TABLE "LearnerTranslationCharge" (
 "id" UUID PRIMARY KEY,
 "month" TEXT NOT NULL,
 "reservedMicros" INTEGER NOT NULL CHECK ("reservedMicros" >= 0),
 "settled" BOOLEAN NOT NULL DEFAULT FALSE,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "LearnerTranslationCharge_month_idx" ON "LearnerTranslationCharge"("month");
