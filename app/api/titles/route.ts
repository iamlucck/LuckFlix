import { protect } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";



import { titleSchema } from "@/lib/title-schema";
import { summarize } from "@/lib/api";

async function handleGET(request: NextRequest) {
  try {
    const search = request.nextUrl.searchParams.get("search");
    const type = request.nextUrl.searchParams.get("type");
    const where: Prisma.TitleWhereInput = {};
    if (search) where.name = { contains: search };
    if (type) {
      if (type !== "MOVIE" && type !== "SERIES") {
        return NextResponse.json({ error: "Tipo de conteúdo inválido." }, { status: 400 });
      }
      where.type = type;
    }
    const titles = await prisma.title.findMany({
      where,
      include: { rating: true, watchHistory: { include: { platform: true }, orderBy: { watchedAt: "asc" } } },
      orderBy: { name: "asc" },
    });
    return NextResponse.json(titles.map(summarize));
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Erro ao consultar títulos." }, { status: 500 });
  }
}

async function handlePOST(request: NextRequest) {
  try {
    const result = titleSchema.safeParse(await request.json().catch(() => null));
    if (!result.success) {
      return NextResponse.json({ error: "Dados inválidos.", details: result.error.issues }, { status: 400 });
    }
    const title = await prisma.title.create({ data: result.data });
    return NextResponse.json(title, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "Título já cadastrado com esse identificador." }, { status: 409 });
    }
    console.error(error);
    return NextResponse.json({ error: "Erro ao cadastrar título." }, { status: 500 });
  }
}

export const GET=protect(handleGET);
export const POST=protect(handlePOST);
