-- Owner-set lyric timing delay per song, applied when publishing (admin-only, local data).
CREATE TABLE "AdminTimingOffset" (
    "songId" UUID NOT NULL,
    "offsetSeconds" DOUBLE PRECISION NOT NULL,
    CONSTRAINT "AdminTimingOffset_pkey" PRIMARY KEY ("songId")
);
ALTER TABLE "AdminTimingOffset" ADD CONSTRAINT "AdminTimingOffset_songId_fkey" FOREIGN KEY ("songId") REFERENCES "Song"("id") ON DELETE CASCADE ON UPDATE CASCADE;
