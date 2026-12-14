import { protect } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { fail, handle } from "@/lib/api";
import { z } from "zod";
const schema = z.object({ titleId: z.number().int().positive(), score: z.number().min(0).max(10), review: z.string().max(10000).nullable().optional() });
async function handleGET() { try { return NextResponse.json(await prisma.rating.findMany({ include: { title: true } })); } catch(e) { return handle(e); } }
async function handlePOST(req: NextRequest) { try { const p = schema.safeParse(await req.json().catch(() => null)); if (!p.success) return fail("Dados inválidos."); const { titleId, ...data } = p.data; return NextResponse.json(await prisma.rating.upsert({ where: { titleId }, create: { titleId, ...data }, update: data })); } catch(e) { return handle(e); } }

export const GET=protect(handleGET);
export const POST=protect(handlePOST);
