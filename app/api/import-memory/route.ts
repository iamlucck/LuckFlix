import { protect } from "@/lib/auth";
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
const item=z.object({id:z.string().regex(/^[1-9]\d*$/),type:z.enum(['MOVIE','SERIES']),group:z.string().min(1).max(1000),season:z.string(),episode:z.string()}).refine(v=>v.type==='MOVIE'||(/^\d+$/.test(v.season)&&/^[1-9]\d*$/.test(v.episode)));
const schema=z.record(z.string().min(1).max(2000),item);
async function init(){await prisma.$executeRaw`CREATE TABLE IF NOT EXISTS LuckFlixImportMemory (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL)`;}
async function handleGET(){try{await init();const rows=await prisma.$queryRaw<{key:string;value:string}[]>`SELECT key,value FROM LuckFlixImportMemory`;return NextResponse.json(Object.fromEntries(rows.map(r=>[r.key,JSON.parse(r.value)])));}catch{return NextResponse.json({error:'Falha ao ler memória'},{status:500});}}
async function handlePOST(req:NextRequest){try{const data=schema.parse(await req.json());const entries=Object.entries(data);if(entries.length>20000)return NextResponse.json({error:'Limite de associações excedido'},{status:400});await init();await prisma.$transaction(async tx=>{for(const [key,value] of entries){await tx.$executeRaw`INSERT INTO LuckFlixImportMemory (key,value) VALUES (${key},${JSON.stringify(value)}) ON CONFLICT(key) DO UPDATE SET value=excluded.value`; }},{timeout:60000});return NextResponse.json({saved:entries.length});}catch{return NextResponse.json({error:'Não foi possível salvar associações'},{status:400});}}

export const GET=protect(handleGET);
export const POST=protect(handlePOST);
