import { prisma } from "@/lib/prisma";
import { tmdb,mapTitleForStorage } from "@/lib/tmdb";
import { z } from "zod";
const schema=z.object({tmdbId:z.number().int().positive(),type:z.enum(['MOVIE','SERIES']),date:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),platform:z.string().trim().min(1).max(100),season:z.number().int().min(0).optional(),episode:z.number().int().positive().optional()});
export type Result={duplicate?:boolean;merged?:boolean;error?:string};
type SeasonData={id:number;name:string;episodes?:{id:number;episode_number:number;name:string;runtime?:number|null}[]};
export type HistoryCache=Map<string,Promise<unknown>>;
export async function importOne(raw:unknown,cache:HistoryCache):Promise<Result>{try{
 const get=(path:string)=>{let v=cache.get(path);if(!v){v=tmdb(path);cache.set(path,v);v.catch(()=>cache.delete(path));}return v;};
 const p=schema.parse(raw);const date=new Date(p.date+'T00:00:00Z');if(!Number.isFinite(+date)||date.toISOString().slice(0,10)!==p.date)throw Error('Data inválida');
 if(p.type==='SERIES'&&(p.season===undefined||p.episode===undefined))throw Error('Informe temporada e episódio');
 const data=mapTitleForStorage(await get(`${p.type==='MOVIE'?'movie':'tv'}/${p.tmdbId}`) as Parameters<typeof mapTitleForStorage>[0],p.type);
 const sd=p.type==='SERIES'?await get(`tv/${p.tmdbId}/season/${p.season}`) as SeasonData:null;
 const ed=sd?.episodes?.find((e:{episode_number:number})=>e.episode_number===p.episode);if(p.type==='SERIES'&&!ed)throw Error('Episódio não encontrado');
 const duplicate=await prisma.$transaction(async tx=>{
 await tx.$queryRaw`SELECT 1 FROM (SELECT pg_advisory_xact_lock(hashtext(current_schema()), ${p.tmdbId}::int)) AS locked`;
 const t=await tx.title.upsert({where:{tmdbId_type:{tmdbId:p.tmdbId,type:p.type}},create:data,update:{}});
 const platform=await tx.platform.upsert({where:{name:p.platform},create:{name:p.platform,type:'STREAMING'},update:{}});
 const fields={platformId:platform.id,watchedAt:date,datePrecision:'EXACT' as const};
 if(p.type==='MOVIE'){if(await tx.watchHistory.findFirst({where:{titleId:t.id,...fields}}))return 'duplicate';
 const candidates=await tx.watchHistory.findMany({where:{titleId:t.id,OR:[{platformId:null},{platformId:platform.id}],AND:[{OR:[{watchedAt:null},{watchedAt:date,datePrecision:'EXACT'}]}]}});
 const merged=candidates.length===1;
 if(merged)await tx.watchHistory.update({where:{id:candidates[0].id},data:fields});else await tx.watchHistory.create({data:{titleId:t.id,...fields}});await tx.title.update({where:{id:t.id},data:{status:'WATCHED'}});return merged?'merged':'created';}
 else {if(!sd||!ed)throw Error('Episódio não encontrado');const s=await tx.season.upsert({where:{titleId_number:{titleId:t.id,number:p.season!}},create:{titleId:t.id,number:p.season!,name:sd.name,tmdbId:sd.id},update:{}});const e=await tx.episode.upsert({where:{seasonId_number:{seasonId:s.id,number:p.episode!}},create:{seasonId:s.id,number:p.episode!,name:ed.name,tmdbId:ed.id,runtime:ed.runtime},update:{}});if(await tx.episodeWatch.findFirst({where:{episodeId:e.id,...fields}}))return 'duplicate';
 const candidates=await tx.episodeWatch.findMany({where:{episodeId:e.id,OR:[{platformId:null},{platformId:platform.id}],AND:[{OR:[{watchedAt:null},{watchedAt:date,datePrecision:'EXACT'}]}]}});
 const merged=candidates.length===1;
 if(merged)await tx.episodeWatch.update({where:{id:candidates[0].id},data:fields});else await tx.episodeWatch.create({data:{episodeId:e.id,...fields}});if(t.status==='PLAN_TO_WATCH')await tx.title.update({where:{id:t.id},data:{status:'WATCHING'}});return merged?'merged':'created';}
 });return {duplicate:duplicate==='duplicate',merged:duplicate==='merged'};
 }catch(e){return {error:e instanceof Error?e.message:'Falha na importação'}}}

