import { protect } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { fail, handle } from "@/lib/api";
import { z } from "zod";
const schema = z.object({ name: z.string().trim().min(1).max(120), type: z.enum(["STREAMING","CINEMA","TV","PHYSICAL_MEDIA","OTHER"]) });
async function handleGET() { try { await prisma.$transaction(['Apple TV','Netflix','Prime Video','Globoplay','Disney+','Max','Crunchyroll'].map(name=>prisma.platform.upsert({where:{name},update:{},create:{name,type:'STREAMING'}}))); await prisma.platform.upsert({where:{name:"Cinema"},update:{},create:{name:"Cinema",type:"CINEMA"}}); return NextResponse.json(await prisma.platform.findMany({ orderBy: { name: "asc" } })); } catch(e) { return handle(e); } }
async function handlePOST(req: NextRequest) { try { const p = schema.safeParse(await req.json().catch(() => null)); if (!p.success) return fail("Dados inválidos."); return NextResponse.json(await prisma.platform.create({ data: p.data }), { status: 201 }); } catch(e) { return handle(e); } }

export const GET=protect(handleGET);
export const POST=protect(handlePOST);
