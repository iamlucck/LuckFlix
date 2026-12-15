import { NextResponse } from 'next/server';
import { current } from '@/lib/auth';
import { main } from '@/lib/prisma';
const json=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'no-store'}});
export async function GET(){try{
 if((await current())?.role!=='admin')return json({error:'Acesso negado'},403);
 const [data]=await main.$queryRaw<Record<string,number>[]>`SELECT
 (SELECT count(*)::int FROM public.lfaccount) accounts,
 (SELECT count(*)::int FROM public.lfaccount WHERE createdat>=now()-interval '7 days') new7,
 (SELECT count(*)::int FROM public.lfaccount WHERE createdat>=now()-interval '30 days') new30,
 (SELECT count(*)::int FROM public.lfaccount WHERE greatest(lastaccess,lastlogin)>=now()-interval '7 days') active7,
 (SELECT count(*)::int FROM public.lfaccount WHERE greatest(lastaccess,lastlogin)>=now()-interval '30 days') active30,
 (SELECT count(*)::int FROM public.lfbackgroundjob WHERE status='queued') queued,
 (SELECT count(*)::int FROM public.lfbackgrounditem WHERE status='pending') pending,
 (SELECT count(*)::int FROM public.lfbackgrounditem WHERE status='done') done,
 (SELECT count(*)::int FROM public.lfbackgrounditem WHERE status='failed') failed,
 (SELECT count(*)::int FROM public.lfinvite) invites,
 (SELECT count(*)::int FROM public.lfinvite WHERE usedat IS NOT NULL) used,
 (SELECT count(*)::int FROM public.lfinvite WHERE usedat IS NULL AND revokedat IS NULL AND expiresat>now()) available,
 (SELECT count(*)::int FROM public.lffeedback WHERE status NOT IN ('resolved','archived')) tickets,
 (SELECT count(*)::int FROM public.lffeedback WHERE status='resolved') resolved,
 (SELECT count(*)::int FROM public.lfpubliccontact WHERE status<>'closed') contacts,
 (SELECT count(*)::int FROM public.lfpubliccontact WHERE status='closed') closed,
 (SELECT count(*)::int FROM public.lfsession WHERE expires>${Date.now()}) sessions`;
 return json({data,generatedAt:new Date().toISOString()});
 }catch{return json({error:'Indicadores indisponíveis'},500);}}
