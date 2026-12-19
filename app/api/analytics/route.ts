import { protect } from "@/lib/auth";
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { handle } from '@/lib/api';
async function handleGET(){try{
 const [general,episodes]=await Promise.all([prisma.watchHistory.findMany({include:{title:{include:{rating:true}},platform:true}}),prisma.episodeWatch.findMany({include:{platform:true,episode:{include:{season:{include:{title:{include:{rating:true}}}}}}}})]);
 const catalog=await prisma.title.findMany({select:{id:true,type:true,status:true,seasons:{where:{number:{gt:0}},select:{episodes:{select:{airDate:true,watchHistory:{select:{id:true}}}}}}}});
 const now=new Date();
 const completed=new Set(catalog.filter(t=>{if(t.type==='MOVIE')return t.status==='WATCHED';if(t.status==='DROPPED'||t.status==='ON_HOLD')return false;const available=t.seasons.flatMap(s=>s.episodes).filter(e=>!e.airDate||e.airDate<=now);return available.length>0&&available.every(e=>e.watchHistory.length>0);}).map(t=>t.id));
 const rows=[...general.map(w=>({key:`t${w.id}`,createdAt:w.createdAt,recordId:w.id,seasonNumber:0,episodeNumber:0,titleId:w.titleId,name:w.title.name,tmdbId:w.title.tmdbId,score:w.title.rating?.score??null,posterPath:w.title.posterPath,type:w.title.type,date:w.watchedAt,precision:w.datePrecision,platform:w.platform?.name,minutes:w.title.type==='MOVIE'?w.title.runtime:null,episode:null})),...episodes.map(w=>({key:`e${w.id}`,createdAt:w.createdAt,recordId:w.id,seasonNumber:w.episode.season.number,episodeNumber:w.episode.number,titleId:w.episode.season.titleId,name:w.episode.season.title.name,tmdbId:w.episode.season.title.tmdbId,score:w.episode.season.title.rating?.score??null,posterPath:w.episode.season.title.posterPath,type:'SERIES',date:w.watchedAt,precision:w.datePrecision,platform:w.platform?.name,minutes:w.episode.runtime,episode:`T${w.episode.season.number} E${w.episode.number}`}))];
 return NextResponse.json(rows.map(r=>({...r,completed:completed.has(r.titleId)})).sort((a,b)=>(b.date?.getTime()??0)-(a.date?.getTime()??0)||b.createdAt.getTime()-a.createdAt.getTime()||(a.titleId===b.titleId?b.seasonNumber-a.seasonNumber||b.episodeNumber-a.episodeNumber:0)||b.recordId-a.recordId||b.key.localeCompare(a.key)));
}catch(e){return handle(e)}}

export const GET=protect(handleGET);
