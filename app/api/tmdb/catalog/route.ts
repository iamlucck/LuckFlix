import { protect } from "@/lib/auth";
import { NextRequest, NextResponse } from 'next/server';
import { TmdbError } from '@/lib/tmdb';
import { discoverBrazil } from "@/lib/discovery";
import { z } from 'zod';
async function handleGET(req: NextRequest) {
 const parsed=z.object({type:z.enum(['MOVIE','SERIES']),page:z.coerce.number().int().min(1).max(500)}).safeParse({type:req.nextUrl.searchParams.get('type'),page:req.nextUrl.searchParams.get('page')??'1'});
 if(!parsed.success)return NextResponse.json({error:'Parâmetros inválidos.'},{status:400});
 const {type,page}=parsed.data;
 try {const first=(page-1)*2+1; if(first>500)return NextResponse.json({error:'Página inválida.'},{status:400}); const initial=await discoverBrazil(type,[first]); const second=first<initial.totalPages?await discoverBrazil(type,[first+1]):null; const results=[...new Map([...initial.results,...(second?.results??[])].map(t=>[t.tmdbId,t])).values()]; return NextResponse.json({results,totalPages:Math.ceil(initial.totalPages/2)});}catch(e){return NextResponse.json({error:e instanceof TmdbError?e.message:'Falha no catálogo.'},{status:e instanceof TmdbError?e.status:502});}
}

export const GET=protect(handleGET);
