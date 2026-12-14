import { protect } from "@/lib/auth";
import { NextRequest, NextResponse } from 'next/server';
import { tmdb, TmdbError } from '@/lib/tmdb';
async function handleGET(request: NextRequest) {
 const id=request.nextUrl.searchParams.get('id')??'';
 if(!/^\d{1,10}$/.test(id)||Number(id)<=0)return NextResponse.json({error:'ID inválido'},{status:400});
 try {
  const d=await tmdb(`movie/${id}`,{append_to_response:'credits'});
  return NextResponse.json({runtime:d.runtime,releaseDate:d.release_date,originalName:d.original_title,genres:(d.genres??[]).map((g:{name:string})=>g.name),vote:d.vote_count>0?d.vote_average:null,backdropPath:d.backdrop_path, synopsis:d.overview, directors:(d.credits?.crew??[]).filter((c:{job:string})=>c.job==='Director').map((c:{name:string})=>c.name),cast:(d.credits?.cast??[]).slice(0,6).map((c:{name:string;character:string;profile_path:string|null})=>({name:c.name,character:c.character,photo:c.profile_path}))});
 } catch(e){return NextResponse.json({error:e instanceof TmdbError?e.message:'Detalhes indisponíveis'},{status:e instanceof TmdbError?e.status:502});}
}

export const GET=protect(handleGET);
