import { protect } from "@/lib/auth";
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
async function handleGET(){
 try {
 const titles=await prisma.title.findMany({where:{OR:[{status:'WATCHING'},{type:'SERIES',status:{in:['PLAN_TO_WATCH','WATCHED']},seasons:{some:{episodes:{some:{watchHistory:{some:{}}}}}}}]},include:{seasons:{where:{number:{gt:0}},orderBy:{number:'asc'},include:{episodes:{orderBy:{number:'asc'},include:{watchHistory:{select:{id:true,watchedAt:true,datePrecision:true}}}}}}}});
 return NextResponse.json(titles.flatMap(t=>{
 const episodes=t.seasons.flatMap(s=>s.episodes.map(e=>({...e,season:s.number})));
 const available=episodes.filter(e=>!e.airDate||e.airDate<=new Date());
 const seen=available.filter(e=>e.watchHistory.length).length;
 const lastEpisodeDate=available.flatMap(e=>e.watchHistory).filter(w=>w.datePrecision==='EXACT'&&w.watchedAt).map(w=>w.watchedAt!.toISOString().slice(0,10)).filter(d=>d<=new Date().toISOString().slice(0,10)).sort().pop()??null;
 const next=available.find(e=>!e.watchHistory.length);
 if(t.type==='SERIES'&&available.length>0&&!next)return [];
 if(t.status!=='WATCHING'&&(!seen||!next))return [];
 return [{id:t.id,seen,lastEpisodeDate,total:available.length,next:next?{season:next.season,number:next.number,name:next.name}:null}];
 }));
 }catch(e){console.error(e);return NextResponse.json({error:'Não foi possível carregar conteúdos em andamento.'},{status:500});}
}

export const GET=protect(handleGET);
