-- Initial hosted baseline: canonical local migrations in dependency order.
-- Source: 20261205_dictionary
-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "PartOfSpeech" AS ENUM ('NOUN', 'VERB', 'ADJECTIVE', 'ADVERB', 'PRONOUN', 'DETERMINER', 'ARTICLE', 'PREPOSITION', 'CONJUNCTION', 'INTERJECTION', 'NUMERAL');

-- CreateEnum
CREATE TYPE "CompletionState" AS ENUM ('PENDING', 'COMPLETE', 'UNRESOLVED', 'UNSUPPORTED', 'FAILED');

-- CreateEnum
CREATE TYPE "EnrichmentStage" AS ENUM ('MORPHOLOGY', 'MEANINGS', 'USAGE', 'ENGLISH_COMPARISONS');

-- CreateEnum
CREATE TYPE "SourceKind" AS ENUM ('PROGRAMMATIC', 'AI', 'OWNER');

-- CreateEnum
CREATE TYPE "CoverageState" AS ENUM ('COMPLETE_FOR_SOURCE', 'PARTIAL', 'UNSUPPORTED', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "DecisionState" AS ENUM ('CANDIDATE', 'ACCEPTED', 'REJECTED');

-- CreateEnum
CREATE TYPE "OwnerOverride" AS ENUM ('INHERIT', 'INCLUDE', 'EXCLUDE');

-- CreateEnum
CREATE TYPE "Assessment" AS ENUM ('YES', 'NO', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "RegisterCode" AS ENUM ('NEUTRAL', 'FORMAL', 'INFORMAL', 'SLANG', 'VULGAR', 'LITERARY', 'ARCHAIC');

-- CreateEnum
CREATE TYPE "GeographicScope" AS ENUM ('UNSPECIFIED', 'GENERAL', 'REGIONAL');

-- CreateEnum
CREATE TYPE "RegionKind" AS ENUM ('COUNTRY', 'AREA');

-- CreateEnum
CREATE TYPE "VariantKind" AS ENUM ('ORTHOGRAPHIC', 'PHONETIC_ELISION');

-- CreateEnum
CREATE TYPE "FormationKind" AS ENUM ('DIMINUTIVE');

-- CreateEnum
CREATE TYPE "EntryRelationKind" AS ENUM ('DERIVATION', 'PRONOMINAL_VARIANT', 'PARTICIPLE_ADJECTIVE');

-- CreateEnum
CREATE TYPE "GrammarTopicState" AS ENUM ('PENDING', 'READY', 'UNRESOLVED', 'UNSUPPORTED', 'FAILED');

-- CreateEnum
CREATE TYPE "GrammarCountingPolicy" AS ENUM ('UNIQUE_PASSAGES');

-- CreateEnum
CREATE TYPE "GrammarTopicCode" AS ENUM ('SUBJUNCTIVE_DESIRE', 'SUBJUNCTIVE_EMOTION', 'SUBJUNCTIVE_DOUBT', 'SUBJUNCTIVE_EVALUATION', 'SUBJUNCTIVE_FUTURE_TIME', 'SUBJUNCTIVE_PURPOSE', 'SUBJUNCTIVE_CONCESSION', 'INDICATIVE_ASSERTED_CONTENT', 'PRESENT_SUBJUNCTIVE', 'IMPERFECT_SUBJUNCTIVE', 'PERFECT_SUBJUNCTIVE', 'PLUPERFECT_SUBJUNCTIVE', 'INDICATIVE_PRETERITE', 'INDICATIVE_IMPERFECT', 'INDICATIVE_PRESENT_PERFECT', 'INDICATIVE_PLUPERFECT', 'CONDITIONAL_HYPOTHETICAL', 'CONDITIONAL_PAST_COUNTERFACTUAL', 'CONDITIONAL_MIXED', 'REFLEXIVE_USE', 'RECIPROCAL_USE', 'PRONOMINAL_USE', 'IMPERSONAL_SE', 'PASSIVE_SE', 'INVOLUNTARY_SE', 'REFLEXIVE_PRETERITE', 'DIRECT_OBJECT_CLITIC', 'INDIRECT_OBJECT_CLITIC', 'COMBINED_OBJECT_CLITICS', 'DATIVE_SE_SUBSTITUTION', 'PREVERBAL_OBJECT_CLITICS', 'ATTACHED_OBJECT_CLITICS', 'INDIRECT_OBJECT_DOUBLING', 'SER_IDENTITY', 'SER_ADJECTIVE', 'ESTAR_ADJECTIVE', 'SER_EVENT_LOCATION', 'ESTAR_LOCATION', 'POR_CAUSE', 'POR_DURATION', 'POR_ROUTE', 'POR_EXCHANGE', 'PARA_PURPOSE', 'PARA_RECIPIENT', 'PARA_DEADLINE', 'PARA_DESTINATION', 'VERB_REQUIRED_PREPOSITION', 'REPORTED_STATEMENT', 'REPORTED_QUESTION', 'PAST_REPORTING_SEQUENCE', 'PAST_MAIN_SUBJUNCTIVE_SEQUENCE', 'PERIPHRASIS_OBLIGATION', 'PERIPHRASIS_PROGRESSIVE', 'PERIPHRASIS_CONTINUATION', 'PERIPHRASIS_REPETITION', 'PERIPHRASIS_ONSET', 'PERIPHRASIS_CESSATION', 'PERIPHRASIS_RECENT_COMPLETION', 'PERIPHRASIS_DURATION', 'RELATIVE_QUE', 'RELATIVE_QUIEN', 'RELATIVE_EL_QUE_CUAL', 'RELATIVE_LO_QUE', 'RELATIVE_CUYO', 'RELATIVE_SUBJUNCTIVE', 'FUTURE_PRESENT_CONJECTURE', 'FUTURE_PERFECT_CONJECTURE', 'CONDITIONAL_PAST_CONJECTURE', 'CONDITIONAL_PERFECT_CONJECTURE');

-- CreateEnum
CREATE TYPE "MeaningKind" AS ENUM ('SOURCE_GLOSS', 'AI_PROPOSAL', 'TRANSLATION');

-- CreateTable
CREATE TABLE "Song" (
    "id" UUID NOT NULL,
    "youtubeVideoId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Song_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Artist" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "Artist_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SongArtist" (
    "songId" UUID NOT NULL,
    "artistId" UUID NOT NULL,
    "creditOrder" INTEGER NOT NULL,

    CONSTRAINT "SongArtist_pkey" PRIMARY KEY ("songId","artistId")
);

-- CreateTable
CREATE TABLE "SongGrammarProfile" (
    "songId" UUID NOT NULL,
    "schemaVersion" TEXT NOT NULL DEFAULT 'grammar-aggregate-v2',
    "countingPolicy" "GrammarCountingPolicy" NOT NULL DEFAULT 'UNIQUE_PASSAGES',
    "fullSongWordCount" INTEGER NOT NULL,
    "countedWordCount" INTEGER NOT NULL,
    "analyzerVersion" TEXT NOT NULL,
    "segmentationVersion" TEXT NOT NULL,
    "topicSetVersion" TEXT NOT NULL,
    "analyzedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SongGrammarProfile_pkey" PRIMARY KEY ("songId")
);

-- CreateTable
CREATE TABLE "SongGrammarTopicResult" (
    "songId" UUID NOT NULL,
    "topicCode" "GrammarTopicCode" NOT NULL,
    "state" "GrammarTopicState" NOT NULL,
    "occurrenceCount" INTEGER,

    CONSTRAINT "SongGrammarTopicResult_pkey" PRIMARY KEY ("songId","topicCode")
);

-- CreateTable
CREATE TABLE "SongWord" (
    "songId" UUID NOT NULL,
    "entryId" UUID NOT NULL,
    "automaticSelected" BOOLEAN NOT NULL DEFAULT false,
    "ownerOverride" "OwnerOverride" NOT NULL DEFAULT 'INHERIT',

    CONSTRAINT "SongWord_pkey" PRIMARY KEY ("songId","entryId")
);

-- CreateTable
CREATE TABLE "SongWordSense" (
    "songId" UUID NOT NULL,
    "entryId" UUID NOT NULL,
    "senseId" UUID NOT NULL,
    "automaticSelected" BOOLEAN NOT NULL DEFAULT false,
    "ownerOverride" "OwnerOverride" NOT NULL DEFAULT 'INHERIT',

    CONSTRAINT "SongWordSense_pkey" PRIMARY KEY ("songId","entryId","senseId")
);

-- CreateTable
CREATE TABLE "DictionaryEntry" (
    "id" UUID NOT NULL,
    "language" TEXT NOT NULL DEFAULT 'es',
    "lemma" TEXT NOT NULL,
    "lemmaKey" TEXT NOT NULL,
    "partOfSpeech" "PartOfSpeech" NOT NULL,
    "homographIndex" INTEGER NOT NULL DEFAULT 0,
    "state" "DecisionState" NOT NULL DEFAULT 'ACCEPTED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DictionaryEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Sense" (
    "id" UUID NOT NULL,
    "entryId" UUID NOT NULL,
    "displayOrder" INTEGER NOT NULL,
    "state" "DecisionState" NOT NULL DEFAULT 'ACCEPTED',
    "meaningKind" "MeaningKind" NOT NULL DEFAULT 'SOURCE_GLOSS',
    "lexicalProperties" JSONB NOT NULL,

    CONSTRAINT "Sense_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SenseTranslation" (
    "id" UUID NOT NULL,
    "senseId" UUID NOT NULL,
    "language" TEXT NOT NULL DEFAULT 'en',
    "text" TEXT NOT NULL,
    "translationKey" TEXT NOT NULL,
    "displayOrder" INTEGER NOT NULL,

    CONSTRAINT "SenseTranslation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WrittenForm" (
    "id" UUID NOT NULL,
    "language" TEXT NOT NULL DEFAULT 'es',
    "spelling" TEXT NOT NULL,
    "spellingKey" TEXT NOT NULL,

    CONSTRAINT "WrittenForm_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MorphologyRevision" (
    "id" UUID NOT NULL,
    "entryId" UUID NOT NULL,
    "coverage" "CoverageState" NOT NULL,
    "importedAnalysisCount" INTEGER NOT NULL,
    "schemaVersion" TEXT NOT NULL,
    "importedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MorphologyRevision_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FormAnalysis" (
    "id" UUID NOT NULL,
    "entryId" UUID NOT NULL,
    "formId" UUID NOT NULL,
    "revisionId" UUID NOT NULL,
    "analysisKey" TEXT NOT NULL,
    "grammar" JSONB NOT NULL,

    CONSTRAINT "FormAnalysis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SourceEvidence" (
    "id" UUID NOT NULL,
    "kind" "SourceKind" NOT NULL,
    "sourceName" TEXT NOT NULL,
    "sourceVersion" TEXT,
    "adapterVersion" TEXT NOT NULL,
    "retrievedAt" TIMESTAMP(3) NOT NULL,
    "recordKey" TEXT,

    CONSTRAINT "SourceEvidence_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EntryEnrichment" (
    "id" UUID NOT NULL,
    "entryId" UUID NOT NULL,
    "stage" "EnrichmentStage" NOT NULL,
    "state" "CompletionState" NOT NULL,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "EntryEnrichment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Region" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "kind" "RegionKind" NOT NULL,

    CONSTRAINT "Region_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SenseUsage" (
    "id" UUID NOT NULL,
    "senseId" UUID NOT NULL,
    "geographicScope" "GeographicScope" NOT NULL,
    "registers" "RegisterCode"[],
    "slang" "Assessment" NOT NULL,

    CONSTRAINT "SenseUsage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EnglishComparison" (
    "id" UUID NOT NULL,
    "senseId" UUID NOT NULL,
    "englishWord" TEXT NOT NULL,
    "englishWordKey" TEXT NOT NULL,
    "cognate" "Assessment" NOT NULL,
    "falseFriend" "Assessment" NOT NULL,

    CONSTRAINT "EnglishComparison_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SpellingVariant" (
    "id" UUID NOT NULL,
    "formId" UUID NOT NULL,
    "entryId" UUID NOT NULL,
    "targetAnalysisId" UUID,
    "targetFormationId" UUID,
    "kind" "VariantKind" NOT NULL,
    "state" "DecisionState" NOT NULL,

    CONSTRAINT "SpellingVariant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VariantSense" (
    "variantId" UUID NOT NULL,
    "entryId" UUID NOT NULL,
    "senseId" UUID NOT NULL,

    CONSTRAINT "VariantSense_pkey" PRIMARY KEY ("variantId","senseId")
);

-- CreateTable
CREATE TABLE "FormationAnalysis" (
    "id" UUID NOT NULL,
    "formId" UUID NOT NULL,
    "entryId" UUID NOT NULL,
    "kind" "FormationKind" NOT NULL,
    "state" "DecisionState" NOT NULL,
    "grammar" JSONB NOT NULL,
    "analysisKey" TEXT NOT NULL,

    CONSTRAINT "FormationAnalysis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FormationSense" (
    "formationId" UUID NOT NULL,
    "entryId" UUID NOT NULL,
    "senseId" UUID NOT NULL,

    CONSTRAINT "FormationSense_pkey" PRIMARY KEY ("formationId","senseId")
);

-- CreateTable
CREATE TABLE "EntryRelation" (
    "id" UUID NOT NULL,
    "sourceEntryId" UUID NOT NULL,
    "targetEntryId" UUID NOT NULL,
    "kind" "EntryRelationKind" NOT NULL,
    "state" "DecisionState" NOT NULL,

    CONSTRAINT "EntryRelation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminLyricRevision" (
    "id" UUID NOT NULL,
    "songId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL,
    "lyrics" TEXT NOT NULL,
    "sentences" JSONB NOT NULL,

    CONSTRAINT "AdminLyricRevision_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminTranslationRun" (
    "id" UUID NOT NULL,
    "sourceRevisionId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL,
    "targetLanguage" TEXT NOT NULL,
    "snapshot" JSONB NOT NULL,

    CONSTRAINT "AdminTranslationRun_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RecoveryProposal" (
    "id" UUID NOT NULL,
    "spelling" TEXT NOT NULL,
    "standardForm" TEXT NOT NULL,
    "lemma" TEXT NOT NULL,
    "partOfSpeech" "PartOfSpeech" NOT NULL,
    "lexicalKind" TEXT NOT NULL,
    "nameKind" TEXT,
    "relation" TEXT NOT NULL,
    "state" "DecisionState" NOT NULL DEFAULT 'CANDIDATE',
    "contextKey" TEXT NOT NULL,
    "sourceName" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RecoveryProposal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_SenseEvidence" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL,

    CONSTRAINT "_SenseEvidence_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_MorphologyEvidence" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL,

    CONSTRAINT "_MorphologyEvidence_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_AnalysisVarieties" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL,

    CONSTRAINT "_AnalysisVarieties_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_AnalysisEvidence" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL,

    CONSTRAINT "_AnalysisEvidence_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_VariantEvidence" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL,

    CONSTRAINT "_VariantEvidence_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_EnrichmentEvidence" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL,

    CONSTRAINT "_EnrichmentEvidence_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_UsageRegions" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL,

    CONSTRAINT "_UsageRegions_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_UsageEvidence" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL,

    CONSTRAINT "_UsageEvidence_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_ComparisonEvidence" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL,

    CONSTRAINT "_ComparisonEvidence_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_FormationEvidence" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL,

    CONSTRAINT "_FormationEvidence_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_RelationEvidence" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL,

    CONSTRAINT "_RelationEvidence_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "Song_youtubeVideoId_key" ON "Song"("youtubeVideoId");

-- CreateIndex
CREATE INDEX "Artist_name_idx" ON "Artist"("name");

-- CreateIndex
CREATE INDEX "SongArtist_artistId_idx" ON "SongArtist"("artistId");

-- CreateIndex
CREATE UNIQUE INDEX "SongArtist_songId_creditOrder_key" ON "SongArtist"("songId", "creditOrder");

-- CreateIndex
CREATE INDEX "SongGrammarTopicResult_topicCode_state_occurrenceCount_idx" ON "SongGrammarTopicResult"("topicCode", "state", "occurrenceCount");

-- CreateIndex
CREATE INDEX "SongWord_entryId_idx" ON "SongWord"("entryId");

-- CreateIndex
CREATE INDEX "SongWordSense_entryId_senseId_idx" ON "SongWordSense"("entryId", "senseId");

-- CreateIndex
CREATE UNIQUE INDEX "DictionaryEntry_language_lemmaKey_partOfSpeech_homographInd_key" ON "DictionaryEntry"("language", "lemmaKey", "partOfSpeech", "homographIndex");

-- CreateIndex
CREATE UNIQUE INDEX "Sense_entryId_id_key" ON "Sense"("entryId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Sense_entryId_displayOrder_key" ON "Sense"("entryId", "displayOrder");

-- CreateIndex
CREATE UNIQUE INDEX "SenseTranslation_senseId_language_translationKey_key" ON "SenseTranslation"("senseId", "language", "translationKey");

-- CreateIndex
CREATE UNIQUE INDEX "SenseTranslation_senseId_displayOrder_key" ON "SenseTranslation"("senseId", "displayOrder");

-- CreateIndex
CREATE UNIQUE INDEX "WrittenForm_language_spellingKey_key" ON "WrittenForm"("language", "spellingKey");

-- CreateIndex
CREATE UNIQUE INDEX "MorphologyRevision_entryId_key" ON "MorphologyRevision"("entryId");

-- CreateIndex
CREATE UNIQUE INDEX "MorphologyRevision_entryId_id_key" ON "MorphologyRevision"("entryId", "id");

-- CreateIndex
CREATE INDEX "FormAnalysis_formId_idx" ON "FormAnalysis"("formId");

-- CreateIndex
CREATE UNIQUE INDEX "FormAnalysis_entryId_id_key" ON "FormAnalysis"("entryId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "FormAnalysis_entryId_formId_analysisKey_key" ON "FormAnalysis"("entryId", "formId", "analysisKey");

-- CreateIndex
CREATE UNIQUE INDEX "EntryEnrichment_entryId_stage_key" ON "EntryEnrichment"("entryId", "stage");

-- CreateIndex
CREATE UNIQUE INDEX "Region_code_key" ON "Region"("code");

-- CreateIndex
CREATE UNIQUE INDEX "EnglishComparison_senseId_englishWordKey_key" ON "EnglishComparison"("senseId", "englishWordKey");

-- CreateIndex
CREATE UNIQUE INDEX "SpellingVariant_entryId_id_key" ON "SpellingVariant"("entryId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "SpellingVariant_formId_targetAnalysisId_kind_key" ON "SpellingVariant"("formId", "targetAnalysisId", "kind");

-- CreateIndex
CREATE UNIQUE INDEX "SpellingVariant_formId_targetFormationId_kind_key" ON "SpellingVariant"("formId", "targetFormationId", "kind");

-- CreateIndex
CREATE UNIQUE INDEX "FormationAnalysis_entryId_id_key" ON "FormationAnalysis"("entryId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "FormationAnalysis_formId_entryId_kind_analysisKey_key" ON "FormationAnalysis"("formId", "entryId", "kind", "analysisKey");

-- CreateIndex
CREATE UNIQUE INDEX "EntryRelation_sourceEntryId_targetEntryId_kind_key" ON "EntryRelation"("sourceEntryId", "targetEntryId", "kind");

-- CreateIndex
CREATE INDEX "AdminLyricRevision_songId_createdAt_idx" ON "AdminLyricRevision"("songId", "createdAt");

-- CreateIndex
CREATE INDEX "AdminTranslationRun_sourceRevisionId_createdAt_idx" ON "AdminTranslationRun"("sourceRevisionId", "createdAt");

-- CreateIndex
CREATE INDEX "RecoveryProposal_spelling_state_idx" ON "RecoveryProposal"("spelling", "state");

-- CreateIndex
CREATE INDEX "_SenseEvidence_B_index" ON "_SenseEvidence"("B");

-- CreateIndex
CREATE INDEX "_MorphologyEvidence_B_index" ON "_MorphologyEvidence"("B");

-- CreateIndex
CREATE INDEX "_AnalysisVarieties_B_index" ON "_AnalysisVarieties"("B");

-- CreateIndex
CREATE INDEX "_AnalysisEvidence_B_index" ON "_AnalysisEvidence"("B");

-- CreateIndex
CREATE INDEX "_VariantEvidence_B_index" ON "_VariantEvidence"("B");

-- CreateIndex
CREATE INDEX "_EnrichmentEvidence_B_index" ON "_EnrichmentEvidence"("B");

-- CreateIndex
CREATE INDEX "_UsageRegions_B_index" ON "_UsageRegions"("B");

-- CreateIndex
CREATE INDEX "_UsageEvidence_B_index" ON "_UsageEvidence"("B");

-- CreateIndex
CREATE INDEX "_ComparisonEvidence_B_index" ON "_ComparisonEvidence"("B");

-- CreateIndex
CREATE INDEX "_FormationEvidence_B_index" ON "_FormationEvidence"("B");

-- CreateIndex
CREATE INDEX "_RelationEvidence_B_index" ON "_RelationEvidence"("B");

-- AddForeignKey
ALTER TABLE "SongArtist" ADD CONSTRAINT "SongArtist_songId_fkey" FOREIGN KEY ("songId") REFERENCES "Song"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SongArtist" ADD CONSTRAINT "SongArtist_artistId_fkey" FOREIGN KEY ("artistId") REFERENCES "Artist"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SongGrammarProfile" ADD CONSTRAINT "SongGrammarProfile_songId_fkey" FOREIGN KEY ("songId") REFERENCES "Song"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SongGrammarTopicResult" ADD CONSTRAINT "SongGrammarTopicResult_songId_fkey" FOREIGN KEY ("songId") REFERENCES "SongGrammarProfile"("songId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SongWord" ADD CONSTRAINT "SongWord_songId_fkey" FOREIGN KEY ("songId") REFERENCES "Song"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SongWord" ADD CONSTRAINT "SongWord_entryId_fkey" FOREIGN KEY ("entryId") REFERENCES "DictionaryEntry"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SongWordSense" ADD CONSTRAINT "SongWordSense_songId_entryId_fkey" FOREIGN KEY ("songId", "entryId") REFERENCES "SongWord"("songId", "entryId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SongWordSense" ADD CONSTRAINT "SongWordSense_entryId_senseId_fkey" FOREIGN KEY ("entryId", "senseId") REFERENCES "Sense"("entryId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Sense" ADD CONSTRAINT "Sense_entryId_fkey" FOREIGN KEY ("entryId") REFERENCES "DictionaryEntry"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SenseTranslation" ADD CONSTRAINT "SenseTranslation_senseId_fkey" FOREIGN KEY ("senseId") REFERENCES "Sense"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MorphologyRevision" ADD CONSTRAINT "MorphologyRevision_entryId_fkey" FOREIGN KEY ("entryId") REFERENCES "DictionaryEntry"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FormAnalysis" ADD CONSTRAINT "FormAnalysis_entryId_fkey" FOREIGN KEY ("entryId") REFERENCES "DictionaryEntry"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FormAnalysis" ADD CONSTRAINT "FormAnalysis_formId_fkey" FOREIGN KEY ("formId") REFERENCES "WrittenForm"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FormAnalysis" ADD CONSTRAINT "FormAnalysis_entryId_revisionId_fkey" FOREIGN KEY ("entryId", "revisionId") REFERENCES "MorphologyRevision"("entryId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EntryEnrichment" ADD CONSTRAINT "EntryEnrichment_entryId_fkey" FOREIGN KEY ("entryId") REFERENCES "DictionaryEntry"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SenseUsage" ADD CONSTRAINT "SenseUsage_senseId_fkey" FOREIGN KEY ("senseId") REFERENCES "Sense"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EnglishComparison" ADD CONSTRAINT "EnglishComparison_senseId_fkey" FOREIGN KEY ("senseId") REFERENCES "Sense"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpellingVariant" ADD CONSTRAINT "SpellingVariant_formId_fkey" FOREIGN KEY ("formId") REFERENCES "WrittenForm"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpellingVariant" ADD CONSTRAINT "SpellingVariant_entryId_fkey" FOREIGN KEY ("entryId") REFERENCES "DictionaryEntry"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpellingVariant" ADD CONSTRAINT "SpellingVariant_entryId_targetAnalysisId_fkey" FOREIGN KEY ("entryId", "targetAnalysisId") REFERENCES "FormAnalysis"("entryId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpellingVariant" ADD CONSTRAINT "SpellingVariant_entryId_targetFormationId_fkey" FOREIGN KEY ("entryId", "targetFormationId") REFERENCES "FormationAnalysis"("entryId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VariantSense" ADD CONSTRAINT "VariantSense_entryId_variantId_fkey" FOREIGN KEY ("entryId", "variantId") REFERENCES "SpellingVariant"("entryId", "id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VariantSense" ADD CONSTRAINT "VariantSense_entryId_senseId_fkey" FOREIGN KEY ("entryId", "senseId") REFERENCES "Sense"("entryId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FormationAnalysis" ADD CONSTRAINT "FormationAnalysis_formId_fkey" FOREIGN KEY ("formId") REFERENCES "WrittenForm"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FormationAnalysis" ADD CONSTRAINT "FormationAnalysis_entryId_fkey" FOREIGN KEY ("entryId") REFERENCES "DictionaryEntry"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FormationSense" ADD CONSTRAINT "FormationSense_entryId_formationId_fkey" FOREIGN KEY ("entryId", "formationId") REFERENCES "FormationAnalysis"("entryId", "id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FormationSense" ADD CONSTRAINT "FormationSense_entryId_senseId_fkey" FOREIGN KEY ("entryId", "senseId") REFERENCES "Sense"("entryId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EntryRelation" ADD CONSTRAINT "EntryRelation_sourceEntryId_fkey" FOREIGN KEY ("sourceEntryId") REFERENCES "DictionaryEntry"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EntryRelation" ADD CONSTRAINT "EntryRelation_targetEntryId_fkey" FOREIGN KEY ("targetEntryId") REFERENCES "DictionaryEntry"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminLyricRevision" ADD CONSTRAINT "AdminLyricRevision_songId_fkey" FOREIGN KEY ("songId") REFERENCES "Song"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminTranslationRun" ADD CONSTRAINT "AdminTranslationRun_sourceRevisionId_fkey" FOREIGN KEY ("sourceRevisionId") REFERENCES "AdminLyricRevision"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_SenseEvidence" ADD CONSTRAINT "_SenseEvidence_A_fkey" FOREIGN KEY ("A") REFERENCES "Sense"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_SenseEvidence" ADD CONSTRAINT "_SenseEvidence_B_fkey" FOREIGN KEY ("B") REFERENCES "SourceEvidence"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_MorphologyEvidence" ADD CONSTRAINT "_MorphologyEvidence_A_fkey" FOREIGN KEY ("A") REFERENCES "MorphologyRevision"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_MorphologyEvidence" ADD CONSTRAINT "_MorphologyEvidence_B_fkey" FOREIGN KEY ("B") REFERENCES "SourceEvidence"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_AnalysisVarieties" ADD CONSTRAINT "_AnalysisVarieties_A_fkey" FOREIGN KEY ("A") REFERENCES "FormAnalysis"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_AnalysisVarieties" ADD CONSTRAINT "_AnalysisVarieties_B_fkey" FOREIGN KEY ("B") REFERENCES "Region"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_AnalysisEvidence" ADD CONSTRAINT "_AnalysisEvidence_A_fkey" FOREIGN KEY ("A") REFERENCES "FormAnalysis"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_AnalysisEvidence" ADD CONSTRAINT "_AnalysisEvidence_B_fkey" FOREIGN KEY ("B") REFERENCES "SourceEvidence"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_VariantEvidence" ADD CONSTRAINT "_VariantEvidence_A_fkey" FOREIGN KEY ("A") REFERENCES "SourceEvidence"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_VariantEvidence" ADD CONSTRAINT "_VariantEvidence_B_fkey" FOREIGN KEY ("B") REFERENCES "SpellingVariant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_EnrichmentEvidence" ADD CONSTRAINT "_EnrichmentEvidence_A_fkey" FOREIGN KEY ("A") REFERENCES "EntryEnrichment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_EnrichmentEvidence" ADD CONSTRAINT "_EnrichmentEvidence_B_fkey" FOREIGN KEY ("B") REFERENCES "SourceEvidence"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_UsageRegions" ADD CONSTRAINT "_UsageRegions_A_fkey" FOREIGN KEY ("A") REFERENCES "Region"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_UsageRegions" ADD CONSTRAINT "_UsageRegions_B_fkey" FOREIGN KEY ("B") REFERENCES "SenseUsage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_UsageEvidence" ADD CONSTRAINT "_UsageEvidence_A_fkey" FOREIGN KEY ("A") REFERENCES "SenseUsage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_UsageEvidence" ADD CONSTRAINT "_UsageEvidence_B_fkey" FOREIGN KEY ("B") REFERENCES "SourceEvidence"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ComparisonEvidence" ADD CONSTRAINT "_ComparisonEvidence_A_fkey" FOREIGN KEY ("A") REFERENCES "EnglishComparison"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ComparisonEvidence" ADD CONSTRAINT "_ComparisonEvidence_B_fkey" FOREIGN KEY ("B") REFERENCES "SourceEvidence"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_FormationEvidence" ADD CONSTRAINT "_FormationEvidence_A_fkey" FOREIGN KEY ("A") REFERENCES "FormationAnalysis"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_FormationEvidence" ADD CONSTRAINT "_FormationEvidence_B_fkey" FOREIGN KEY ("B") REFERENCES "SourceEvidence"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_RelationEvidence" ADD CONSTRAINT "_RelationEvidence_A_fkey" FOREIGN KEY ("A") REFERENCES "EntryRelation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_RelationEvidence" ADD CONSTRAINT "_RelationEvidence_B_fkey" FOREIGN KEY ("B") REFERENCES "SourceEvidence"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Application invariants also enforced at the relational boundary.
ALTER TABLE "SpellingVariant" ADD CONSTRAINT "SpellingVariant_one_target" CHECK (num_nonnulls("targetAnalysisId", "targetFormationId") = 1);
ALTER TABLE "SongGrammarTopicResult" ADD CONSTRAINT "SongGrammarTopicResult_ready_count" CHECK (("state" = 'READY') = ("occurrenceCount" IS NOT NULL));
ALTER TABLE "DictionaryEntry" ADD CONSTRAINT "DictionaryEntry_canonical" CHECK (lemma = lower(normalize(lemma, NFC)) AND "lemmaKey" = lemma);
ALTER TABLE "WrittenForm" ADD CONSTRAINT "WrittenForm_canonical" CHECK (spelling = lower(normalize(spelling, NFC)) AND "spellingKey" = spelling);

-- Source: 20261205_admin_translation
-- Allow an unpublished LRCLIB-linked admin draft before video selection.
ALTER TABLE "Song" ALTER COLUMN "youtubeVideoId" DROP NOT NULL;
ALTER TABLE "Song" ADD COLUMN "lrclibRecordId" INTEGER;
CREATE UNIQUE INDEX "Song_lrclibRecordId_key" ON "Song"("lrclibRecordId");

-- Admin source revisions and runs are immutable history, never overwritten.
CREATE FUNCTION reject_admin_history_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'Admin translation history is append-only';
END;
$$;
CREATE TRIGGER admin_lyrics_append_only BEFORE UPDATE OR DELETE ON "AdminLyricRevision"
FOR EACH ROW EXECUTE FUNCTION reject_admin_history_change();
CREATE TRIGGER admin_translations_append_only BEFORE UPDATE OR DELETE ON "AdminTranslationRun"
FOR EACH ROW EXECUTE FUNCTION reject_admin_history_change();

-- Source: 20261205_owner_token_corrections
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

-- Source: 20261206_admin_token_runs
CREATE TABLE "AdminTokenRun" (
 "id" UUID NOT NULL PRIMARY KEY,
 "sourceRevisionId" UUID NOT NULL REFERENCES "AdminLyricRevision"("id"),
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "snapshot" JSONB NOT NULL
);
CREATE INDEX "AdminTokenRun_sourceRevisionId_createdAt_idx" ON "AdminTokenRun"("sourceRevisionId", "createdAt");

-- Source: 20261206_dictionary_components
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

-- Source: 20261206_meaning_curation
-- Reversible owner deletions retain stable import identities and provenance.
ALTER TABLE "Sense" ADD COLUMN "deletedAt" TIMESTAMP(3);
ALTER TABLE "SenseTranslation" ADD COLUMN "deletedAt" TIMESTAMP(3);

-- Source: 20261206_lyric_timing
CREATE TABLE "AdminLyricTiming" (
 "sourceRevisionId" UUID NOT NULL PRIMARY KEY,
 "snapshot" JSONB NOT NULL,
 CONSTRAINT "AdminLyricTiming_sourceRevisionId_fkey" FOREIGN KEY ("sourceRevisionId") REFERENCES "AdminLyricRevision"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- Source: 20261206_learner_translation_budget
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
