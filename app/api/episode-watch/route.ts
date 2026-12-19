import { protect } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { fail, handle } from '@/lib/api';
import { z } from 'zod';
const schema=z.object({episodeId:z.number().int().positive().optional(),seasonId:z.number().int().positive().optional(),date:z.iso.date(),platformId:z.number().int().positive().optional(),mode:z.enum(['watch','unwatch','through','rewatch']).default('watch')});
async function handlePOST(req:NextRequest){try{
 const p=schema.safeParse(await req.json());if(!p.success)return fail('Dados inválidos.');
 const {episodeId,seasonId,date,platformId,mode}=p.data;
 if(Boolean(episodeId)===Boolean(seasonId))return fail('Selecione episódio ou temporada.');
 if(mode!=='watch'&&!episodeId)return fail('Selecione um episódio.');
 const count=await prisma.$transaction(async tx=>{
 const target=episodeId?await tx.episode.findUniqueOrThrow({where:{id:episodeId}}):null;
 if(mode==='unwatch')return (await tx.episodeWatch.deleteMany({where:{episodeId:episodeId!}})).count;
 const selection=mode==='through'?{seasonId:target!.seasonId,number:{lte:target!.number}}:episodeId?{id:episodeId}:{seasonId};
 const episodes=await tx.episode.findMany({where:{...selection,OR:[{airDate:null},{airDate:{lte:new Date()}}],...(mode==='rewatch'?{}:{watchHistory:{none:{}}})}});
 if(!episodes.length)return 0;
 return (await tx.episodeWatch.createMany({data:episodes.map(e=>({episodeId:e.id,watchedAt:new Date(date),datePrecision:'EXACT' as const,platformId}))})).count;
 },{isolationLevel:'Serializable'});
 return NextResponse.json({count});
 }catch(e){return handle(e)}}
export const POST=protect(handlePOST);
