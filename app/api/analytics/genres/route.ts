import { protect } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';
import { tmdb } from '@/lib/tmdb';
async function handleGET(req:NextRequest){
 const id=req.nextUrl.searchParams.get('id')||''; const type=req.nextUrl.searchParams.get('type');
 if(!/^\d{1,10}$/.test(id)||Number(id)<1||(type!=='MOVIE'&&type!=='SERIES'))return NextResponse.json({error:'Parâmetros inválidos'},{status:400});
 try{const d=await tmdb(`${type==='MOVIE'?'movie':'tv'}/${id}`);return NextResponse.json({genres:(d.genres||[]).map((g:{name:string})=>g.name).filter(Boolean)});}catch{return NextResponse.json({error:'Metadados indisponíveis'},{status:502});}
}
export const GET=protect(handleGET);
