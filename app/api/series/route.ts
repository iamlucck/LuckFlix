import { protect } from "@/lib/auth";
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { tmdb } from '@/lib/tmdb';
import { fail, handle } from '@/lib/api';
import { z } from 'zod';
const include = { episodes: { orderBy: { number: 'asc' as const }, include: { watchHistory: true } } };
async function handleGET(req: NextRequest) { try { const titleId=Number(req.nextUrl.searchParams.get('titleId')); return NextResponse.json(await prisma.season.findMany({where:{titleId},include,orderBy:{number:'asc'}})); } catch(e){return handle(e)} }
const schema=z.object({titleId:z.number().int().positive(),season:z.number().int().min(0).optional()});
async function handlePOST(req: NextRequest){try{const p=schema.parse(await req.json());const title=await prisma.title.findUnique({where:{id:p.titleId}});if(!title?.tmdbId||title.type!=='SERIES')return fail('Série TMDB não encontrada.',404);const data=await tmdb(`tv/${title.tmdbId}`);const seasons=z.array(z.object({season_number:z.number(),id:z.number(),name:z.string().optional(),overview:z.string().optional(),poster_path:z.string().nullable().optional()})).parse(data.seasons);for(const s of seasons){const fields={tmdbId:s.id,name:s.name,synopsis:s.overview,posterPath:s.poster_path};await prisma.season.upsert({where:{titleId_number:{titleId:title.id,number:s.season_number}},create:{titleId:title.id,number:s.season_number,...fields},update:fields});}for(const number of (p.season===undefined?seasons.map(s=>s.season_number):[p.season])){const season=await prisma.season.findUniqueOrThrow({where:{titleId_number:{titleId:title.id,number:number}}});const d=await tmdb(`tv/${title.tmdbId}/season/${number}`);const episodes=z.array(z.object({id:z.number(),episode_number:z.number(),name:z.string().optional(),overview:z.string().optional(),runtime:z.number().nullable().optional(),still_path:z.string().nullable().optional(),air_date:z.string().nullable().optional()})).parse(d.episodes);await prisma.$transaction(episodes.map(e=>{const fields={tmdbId:e.id,name:e.name,synopsis:e.overview,runtime:e.runtime,stillPath:e.still_path,airDate:e.air_date?new Date(e.air_date):null};return prisma.episode.upsert({where:{seasonId_number:{seasonId:season.id,number:e.episode_number}},create:{seasonId:season.id,number:e.episode_number,...fields},update:fields})}));}return NextResponse.json(await prisma.season.findMany({where:{titleId:title.id},include,orderBy:{number:'asc'}}));}catch(e){return handle(e)}}

export const GET=protect(handleGET);
export const POST=protect(handlePOST);
