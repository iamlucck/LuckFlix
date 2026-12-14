import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
export const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
export function handle(error: unknown) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2025" || error.code === "P2003") return fail("Registro relacionado não encontrado.", 404);
    if (error.code === "P2002") return fail("Registro duplicado.", 409);
  }
  console.error(error);
  return fail("Erro interno.", 500);
}
export const includeTitle = { rating: true, watchHistory: { include: { platform: true }, orderBy: { watchedAt: "asc" as const } } };
export function summarize<T extends { watchHistory: { watchedAt: Date | null; datePrecision: string }[] }>(title: T) {
  const known = title.watchHistory.filter(w => w.watchedAt !== null);
  const first = known[0]; const last = known[known.length - 1];
  return { ...title, watchCount: title.watchHistory.length, firstWatchedAt: first?.watchedAt ?? null, firstDatePrecision: first?.datePrecision ?? null, lastWatchedAt: last?.watchedAt ?? null, lastDatePrecision: last?.datePrecision ?? null, hasUnknownDates: known.length !== title.watchHistory.length };
}
