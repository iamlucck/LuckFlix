CREATE TYPE "TitleType" AS ENUM ('MOVIE', 'SERIES');
CREATE TYPE "WatchStatus" AS ENUM ('PLAN_TO_WATCH', 'WATCHING', 'WATCHED', 'ON_HOLD', 'DROPPED');
CREATE TYPE "PlatformType" AS ENUM ('STREAMING', 'CINEMA', 'TV', 'PHYSICAL_MEDIA', 'OTHER');
CREATE TYPE "DatePrecision" AS ENUM ('EXACT', 'MONTH', 'YEAR', 'UNKNOWN');
CREATE TABLE "Title" (
    "id" SERIAL PRIMARY KEY,
    "tmdbId" INTEGER,
    "name" TEXT NOT NULL,
    "originalName" TEXT,
    "type" "TitleType" NOT NULL,
    "releaseYear" INTEGER,
    "synopsis" TEXT,
    "posterPath" TEXT,
    "backdropPath" TEXT,
    "runtime" INTEGER,
    "status" "WatchStatus" NOT NULL DEFAULT 'PLAN_TO_WATCH',
    "favorite" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL
);
CREATE TABLE "Platform" (
    "id" SERIAL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "type" "PlatformType" NOT NULL,
    "logoUrl" TEXT,
    "website" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL
);
CREATE TABLE "WatchHistory" (
    "id" SERIAL PRIMARY KEY,
    "titleId" INTEGER NOT NULL,
    "platformId" INTEGER,
    "watchedAt" TIMESTAMP(3),
    "datePrecision" "DatePrecision" NOT NULL DEFAULT 'UNKNOWN',
    "location" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "WatchHistory_titleId_fkey" FOREIGN KEY ("titleId") REFERENCES "Title" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "WatchHistory_platformId_fkey" FOREIGN KEY ("platformId") REFERENCES "Platform" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE TABLE "Rating" (
    "id" SERIAL PRIMARY KEY,
    "titleId" INTEGER NOT NULL,
    "score" DOUBLE PRECISION NOT NULL,
    "review" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Rating_titleId_fkey" FOREIGN KEY ("titleId") REFERENCES "Title" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE TABLE "Season" (
    "id" SERIAL PRIMARY KEY,
    "titleId" INTEGER NOT NULL,
    "tmdbId" INTEGER,
    "number" INTEGER NOT NULL,
    "name" TEXT,
    "synopsis" TEXT,
    "posterPath" TEXT,
    "releaseYear" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Season_titleId_fkey" FOREIGN KEY ("titleId") REFERENCES "Title" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE TABLE "Episode" (
    "id" SERIAL PRIMARY KEY,
    "seasonId" INTEGER NOT NULL,
    "tmdbId" INTEGER,
    "number" INTEGER NOT NULL,
    "name" TEXT,
    "synopsis" TEXT,
    "runtime" INTEGER,
    "airDate" TIMESTAMP(3),
    "stillPath" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Episode_seasonId_fkey" FOREIGN KEY ("seasonId") REFERENCES "Season" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE TABLE "EpisodeWatch" (
    "id" SERIAL PRIMARY KEY,
    "episodeId" INTEGER NOT NULL,
    "platformId" INTEGER,
    "watchedAt" TIMESTAMP(3),
    "datePrecision" "DatePrecision" NOT NULL DEFAULT 'UNKNOWN',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "EpisodeWatch_episodeId_fkey" FOREIGN KEY ("episodeId") REFERENCES "Episode" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "EpisodeWatch_platformId_fkey" FOREIGN KEY ("platformId") REFERENCES "Platform" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX "Title_name_idx" ON "Title"("name");
CREATE INDEX "Title_type_idx" ON "Title"("type");
CREATE INDEX "Title_status_idx" ON "Title"("status");
CREATE UNIQUE INDEX "Title_tmdbId_type_key" ON "Title"("tmdbId", "type");
CREATE UNIQUE INDEX "Platform_name_key" ON "Platform"("name");
CREATE INDEX "WatchHistory_titleId_watchedAt_idx" ON "WatchHistory"("titleId", "watchedAt");
CREATE INDEX "WatchHistory_platformId_idx" ON "WatchHistory"("platformId");
CREATE UNIQUE INDEX "Rating_titleId_key" ON "Rating"("titleId");
CREATE UNIQUE INDEX "Season_titleId_number_key" ON "Season"("titleId", "number");
CREATE UNIQUE INDEX "Episode_seasonId_number_key" ON "Episode"("seasonId", "number");
CREATE INDEX "EpisodeWatch_episodeId_watchedAt_idx" ON "EpisodeWatch"("episodeId", "watchedAt");
CREATE INDEX "EpisodeWatch_platformId_idx" ON "EpisodeWatch"("platformId");
CREATE TABLE luckfliximportmemory (key TEXT PRIMARY KEY, value TEXT NOT NULL);
