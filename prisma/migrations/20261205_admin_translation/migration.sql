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
