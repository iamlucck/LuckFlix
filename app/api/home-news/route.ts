import {NextRequest,NextResponse} from 'next/server';
import {current,sameOrigin} from '@/lib/auth';
import {main} from '@/lib/prisma';
import {defaultNews,validNews} from '@/lib/home-news';
const json=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'no-store'}});
export async function GET(){try{const rows=await main.$queryRaw<{value:unknown}[]>`SELECT value FROM public.lfhomenews WHERE id=1`;const value=rows[0]?.value??defaultNews;return json({item:validNews(value)?value:defaultNews});}catch(error){console.error("[home-news] leitura",error);return json({item:defaultNews,unavailable:true});}}
export async function POST(req:NextRequest){try{if(!await sameOrigin()||(await current())?.role!=='admin')return json({error:'Acesso negado.'},403);const b=await req.json();if(!validNews(b.item))return json({error:'Dados inválidos.'},400);const value=JSON.stringify(b.item);await main.$executeRaw`INSERT INTO public.lfhomenews(id,value) VALUES (1,${value}::jsonb) ON CONFLICT(id) DO UPDATE SET value=excluded.value`;return json({ok:true});}catch{return json({error:'Não foi possível salvar. Confira a migração SQL.'},503);}}
