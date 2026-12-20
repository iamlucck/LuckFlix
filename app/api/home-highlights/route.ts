import {NextRequest,NextResponse} from 'next/server';
import {current,sameOrigin} from '@/lib/auth';
import {main} from '@/lib/prisma';
import {defaultHighlights,validHighlights} from '@/lib/home-highlights';
const json=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'no-store'}});
export async function GET(){try{const rows=await main.$queryRaw<{value:unknown}[]>`SELECT value FROM public.lfhomehighlights WHERE id=1`;const value=rows[0]?.value??defaultHighlights;return json({items:validHighlights(value)?value:defaultHighlights});}catch(error){console.error("[home-highlights] leitura",error);return json({items:defaultHighlights,unavailable:true});}}
export async function POST(req:NextRequest){try{if(!await sameOrigin()||(await current())?.role!=='admin')return json({error:'Acesso negado.'},403);const b=await req.json();if(!validHighlights(b.items))return json({error:'Dados inválidos.'},400);const value=JSON.stringify(b.items);await main.$executeRaw`INSERT INTO public.lfhomehighlights(id,value) VALUES (1,${value}::jsonb) ON CONFLICT(id) DO UPDATE SET value=excluded.value`;return json({ok:true});}catch{return json({error:'Não foi possível salvar. Confira a migração SQL.'},503);}}
