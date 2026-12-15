import { NextRequest, NextResponse } from 'next/server';
import { protect } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { fail, handle } from '@/lib/api';
import { z } from 'zod';
const schema=z.object({episodeId:z.number().int().positive().optional(),seasonId:z.number().int().positive().optional(),date:z.iso.date(),platformId:z.number().int().positive().optional()});
export const POST=protect(async (req:NextRequest)=>{try{const p=schema.safeParse(await req.json());if(!p.success)return fail('Dados inválidos.');const {episodeId,seasonId,date,platformId}=p.data;if(!episodeId&&!seasonId)return fail('Selecione episódio ou temporada.');const episodes=await prisma.episode.findMany({where:episodeId?{id:episodeId}:{seasonId,watchHistory:{none:{}}}});await prisma.$transaction(episodes.map(e=>prisma.episodeWatch.create({data:{episodeId:e.id,watchedAt:new Date(date),datePrecision:'EXACT',platformId}})));return NextResponse.json({count:episodes.length});}catch(e){return handle(e)}});
