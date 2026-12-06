CREATE TABLE "DictionaryDecomposition" (
 "id" UUID PRIMARY KEY, "formKey" TEXT NOT NULL,
 "state" "DecisionState" NOT NULL DEFAULT 'CANDIDATE',
 "origin" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "DictionaryDecomposition_formKey_state_idx" ON "DictionaryDecomposition"("formKey", "state");
CREATE TABLE "DictionaryComponent" (
 "decompositionId" UUID NOT NULL REFERENCES "DictionaryDecomposition"("id") ON DELETE CASCADE,
 "position" INTEGER NOT NULL CHECK ("position" >= 0), "lemma" TEXT NOT NULL, "partOfSpeech" TEXT NOT NULL,
 "entryId" UUID REFERENCES "DictionaryEntry"("id") ON DELETE RESTRICT,
 PRIMARY KEY ("decompositionId", "position")
);
CREATE INDEX "DictionaryComponent_entryId_idx" ON "DictionaryComponent"("entryId");
