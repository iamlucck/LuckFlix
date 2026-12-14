import { protect } from "@/lib/auth";
import { NextRequest, NextResponse } from 'next/server';
import { tmdb, mapTitle, TmdbError } from '@/lib/tmdb';
import { z } from 'zod';
async function handleGET(req: NextRequest) {
 const parsed=z.object({type:z.enum(['MOVIE','SERIES']),page:z.coerce.number().int().min(1).max(500)}).safeParse({type:req.nextUrl.searchParams.get('type'),page:req.nextUrl.searchParams.get('page')??'1'});
 if(!parsed.success)return NextResponse.json({error:'Parâmetros inválidos.'},{status:400});
 const {type,page}=parsed.data;
 try {const data=await tmdb(`discover/${type==='MOVIE'?'movie':'tv'}`,{page:String(page),include_adult:'false',sort_by:'popularity.desc'});return NextResponse.json({results:(data.results as (Parameters<typeof mapTitle>[0]&{adult?:boolean})[]).filter(x=>!x.adult).map(x=>mapTitle(x,type)),totalPages:Math.max(1,Math.min(500,data.total_pages))});}catch(e){return NextResponse.json({error:e instanceof TmdbError?e.message:'Falha no catálogo.'},{status:e instanceof TmdbError?e.status:502});}
}

export const GET=protect(handleGET);
