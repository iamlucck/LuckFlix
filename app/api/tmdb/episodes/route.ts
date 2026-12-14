import { protect } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { tmdb, TmdbError } from "@/lib/tmdb";
async function handleGET(req: NextRequest) {
 const id=req.nextUrl.searchParams.get("id")||"", season=req.nextUrl.searchParams.get("season")||"";
 if(!/^\d+$/.test(id)||Number(id)<1||(season!=="all"&&!/^\d+$/.test(season)))return NextResponse.json({error:"Parametros invalidos"},{status:400});
 try {
  const seasons:number[]=season==='all'?(await tmdb(`tv/${id}`,{language:"pt-BR"})).seasons.map((s:{season_number:number})=>s.season_number):[Number(season)];
  const local=await prisma.title.findFirst({where:{tmdbId:Number(id),type:"SERIES"},select:{seasons:{select:{number:true,episodes:{select:{number:true,name:true}}}}}}).catch(()=>null);
  const episodes=[];for(const n of seasons){
  const path=`tv/${id}/season/${n}`;
  const pt=await tmdb(path,{language:"pt-BR"});
  type Ep={episode_number:number;name?:string};
  const locales=await Promise.all(["en-US","pt-PT","es-ES","es-MX","ja-JP","ko-KR","fr-FR"].map(language=>tmdb(path,{language}).catch(()=>({episodes:[]}))));
  const maps=locales.map(data=>new Map<number,string>((data.episodes as Ep[]).map(e=>[e.episode_number,e.name||""])));
  episodes.push(...(pt.episodes as Ep[]).map(e=>({season:n,number:e.episode_number,name:e.name||"",english:maps[0].get(e.episode_number)||"",aliases:Array.from(new Set([...maps.map(m=>m.get(e.episode_number)||""),local?.seasons.find(s=>s.number===n)?.episodes.find(x=>x.number===e.episode_number)?.name||""].filter(Boolean)))})));}

  return NextResponse.json({episodes});
 }catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Falha TMDB"},{status:e instanceof TmdbError?e.status:502});}
}

export const GET=protect(handleGET);
