import { protect } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { tmdb, mapTitleForStorage, TmdbError } from "@/lib/tmdb";
import { z } from "zod";

async function handlePOST(request: NextRequest) {
  const parsed = z.object({ tmdbId: z.number().int().positive().max(2147483647), type: z.enum(["MOVIE", "SERIES"]) }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Dados invalidos." }, { status: 400 });
  const { tmdbId, type } = parsed.data;
  try {
    const existing = await prisma.title.findUnique({ where: { tmdbId_type: { tmdbId, type } } });
    if (existing) return NextResponse.json(existing);
    const data = mapTitleForStorage(await tmdb(`${type === "MOVIE" ? "movie" : "tv"}/${tmdbId}`), type);
    const title = await prisma.title.upsert({ where: { tmdbId_type: { tmdbId, type } }, create: data, update: {} });
    return NextResponse.json(title);
  } catch (error) {
    return NextResponse.json({ error: error instanceof TmdbError ? error.message : "Falha ao importar titulo." }, { status: error instanceof TmdbError ? error.status : 500 });
  }
}

export const POST=protect(handlePOST);
