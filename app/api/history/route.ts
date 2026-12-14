import { protect } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { fail, handle } from "@/lib/api";
import { z } from "zod";
const schema = z.object({ titleId: z.number().int().positive(), platformId: z.number().int().positive().optional(), watchedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(), datePrecision: z.enum(["EXACT","MONTH","YEAR","UNKNOWN"]).optional(), location: z.string().max(250).optional(), notes: z.string().max(5000).optional() });
async function handleGET(req: NextRequest) { try { const raw = req.nextUrl.searchParams.get("titleId"); const id = raw === null ? undefined : Number(raw); if (id !== undefined && (!Number.isSafeInteger(id) || id <= 0)) return fail("ID inválido."); return NextResponse.json(await prisma.watchHistory.findMany({ where: { titleId: id }, include: { title: true, platform: true }, orderBy: { watchedAt: "desc" } })); } catch(e) { return handle(e); } }
async function handlePOST(req: NextRequest) { try {
  const p = schema.safeParse(await req.json().catch(() => null)); if (!p.success) return fail("Dados inválidos.");
  const { watchedAt, datePrecision, ...rest } = p.data;
  const precision = datePrecision ?? (watchedAt ? "EXACT" : "UNKNOWN");
  const date = watchedAt ? new Date(watchedAt + "T00:00:00.000Z") : null;
  if (date && (Number.isNaN(date.getTime()) || date.toISOString().slice(0,10) !== watchedAt)) return fail("Data inválida.");
  if ((precision === "UNKNOWN") !== (date === null) || (precision === "MONTH" && !watchedAt?.endsWith("-01")) || (precision === "YEAR" && !watchedAt?.endsWith("-01-01"))) return fail("Data incompatível com a precisão.");
  const result = await prisma.$transaction(async tx => {
    const title = await tx.title.findUniqueOrThrow({ where: { id: rest.titleId } });
    const watch = await tx.watchHistory.create({ data: { ...rest, watchedAt: date, datePrecision: precision } });
    if (title.type === "MOVIE") await tx.title.update({ where: { id: title.id }, data: { status: "WATCHED" } });
    return watch;
  });
  return NextResponse.json(result, { status: 201 });
} catch(e) { return handle(e); } }

export const GET=protect(handleGET);
export const POST=protect(handlePOST);
