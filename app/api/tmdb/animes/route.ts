import { protect } from "@/lib/auth";
import { NextRequest, NextResponse } from 'next/server';
import { tmdb } from '@/lib/tmdb';
import { isAnimeMetadata } from '@/lib/anime';
import { discoverBrazil } from '@/lib/discovery';
const cache = new Map<number,{anime:boolean;until:number}>();
async function handleGET(req:NextRequest){
 try{
 const raw=req.nextUrl.searchParams.get('ids');
 if(raw!==null){const ids=raw.split(',').map(Number);if(ids.length>20||ids.some(id=>!Number.isSafeInteger(id)||id<=0))return NextResponse.json({error:'IDs inválidos'},{status:400});const found:number[]=[];const checked:number[]=[];let failed=false;
 for(let i=0;i<ids.length;i+=4){await Promise.all(ids.slice(i,i+4).map(async id=>{try{let entry=cache.get(id);if(!entry||entry.until<Date.now()){const d=await tmdb(`tv/${id}`);const anime=isAnimeMetadata(d);if(anime===undefined){failed=true;return;}entry={anime,until:Date.now()+3600000};cache.set(id,entry)}checked.push(id);if(entry.anime)found.push(id)}catch{failed=true}}));}return NextResponse.json({ids:found,checked,partial:failed});}
 const [country,language]=await Promise.all([
 discoverBrazil('SERIES',[1,2],{with_genres:'16',with_origin_country:'JP'}),
 discoverBrazil('SERIES',[1,2],{with_genres:'16',with_original_language:'ja'})]);
 const results=[...new Map([...country.results,...language.results].filter(t=>t.isAnime===true).map(t=>[t.tmdbId,t])).values()];
 return NextResponse.json({results});
 }catch{return NextResponse.json({error:'Animes indisponíveis'},{status:502});}
}

export const GET=protect(handleGET);
