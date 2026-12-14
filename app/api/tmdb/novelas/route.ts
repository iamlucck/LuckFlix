import { protect } from "@/lib/auth";
import { NextRequest, NextResponse } from 'next/server';
import { tmdb, mapTitle } from '@/lib/tmdb';
const cache = new Map<number,{soap:boolean;until:number}>();
async function handleGET(req:NextRequest){
 try{
 const raw=req.nextUrl.searchParams.get('ids');
 if(raw!==null){const ids=raw.split(',').map(Number);if(ids.length>20||ids.some(id=>!Number.isSafeInteger(id)||id<=0))return NextResponse.json({error:'IDs inválidos'},{status:400});const found:number[]=[];let failed=false;
 for(let i=0;i<ids.length;i+=4){await Promise.all(ids.slice(i,i+4).map(async id=>{try{let entry=cache.get(id);if(!entry||entry.until<Date.now()){const d=await tmdb(`tv/${id}`);entry={soap:(d.genres??[]).some((g:{id:number})=>g.id===10766),until:Date.now()+3600000};cache.set(id,entry)}if(entry.soap)found.push(id)}catch{failed=true}}));}return NextResponse.json({ids:found,partial:failed});}
 const d=await tmdb('discover/tv',{with_genres:'10766',watch_region:'BR',with_watch_providers:'307',with_watch_monetization_types:'flatrate|free|ads',sort_by:'popularity.desc'});
 return NextResponse.json({results:(d.results??[]).map((t:Parameters<typeof mapTitle>[0])=>mapTitle(t,'SERIES'))});
 }catch{return NextResponse.json({error:'Novelas indisponíveis'},{status:502});}
}

export const GET=protect(handleGET);
