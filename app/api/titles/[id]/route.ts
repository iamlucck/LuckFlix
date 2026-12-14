import { protect } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { fail, handle } from "@/lib/api";
import { includeTitle, summarize } from "@/lib/api";
import { titleSchema } from "@/lib/title-schema";
type Context = { params: Promise<{ id: string }> };
async function getId(ctx: Context) { const id = Number((await ctx.params).id); return Number.isSafeInteger(id) && id > 0 ? id : null; }
async function handleGET(_: NextRequest, ctx: Context) {
  try { const id = await getId(ctx); if (!id) return fail("ID inválido.");
    const title = await prisma.title.findUnique({ where: { id }, include: includeTitle });
    return title ? NextResponse.json(summarize(title)) : fail("Título não encontrado.", 404);
  } catch (e) { return handle(e); }
}
async function handlePATCH(req: NextRequest, ctx: Context) {
  try { const id = await getId(ctx); if (!id) return fail("ID inválido.");
    const body = await req.json().catch(() => null);
    const parsed = titleSchema.omit({ type: true }).partial().safeParse(body);
    if (!parsed.success || !Object.keys(parsed.data).length) return fail("Dados inválidos.");
    const data = parsed.data;
    if (!("favorite" in body)) delete data.favorite;
    if (!("status" in body)) delete data.status;
    if (!Object.keys(data).length) return fail("Nenhum campo editável.");
    return NextResponse.json(await prisma.title.update({ where: { id }, data }));
  } catch (e) { return handle(e); }
}
async function handleDELETE(_: NextRequest, ctx: Context) {
  try { const id = await getId(ctx); if (!id) return fail("ID inválido.");
    await prisma.title.delete({ where: { id } }); return new NextResponse(null, { status: 204 });
  } catch (e) { return handle(e); }
}

export const GET=protect(handleGET);
export const PATCH=protect(handlePATCH);
export const DELETE=protect(handleDELETE);
