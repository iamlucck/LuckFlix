import { NextResponse } from 'next/server';
import { current } from '@/lib/auth';
import { main } from '@/lib/prisma';
import { LEGAL_VERSION } from '@/lib/legal';
export async function GET(){
 try{
  if((await current())?.role!=='admin')return NextResponse.json({error:'Acesso negado'},{status:403});
  const [data]=await main.$queryRaw`SELECT (SELECT count(*)::int FROM public.lfaccount) AS accounts,(SELECT count(*)::int FROM public.lflegalacceptance WHERE version=${LEGAL_VERSION}) AS accepted,(SELECT count(*)::int FROM public.lfsession WHERE expires<${Date.now()}) AS expired,(SELECT count(*)::int FROM public.lfaudit WHERE action IN ('delete-user','bulk-delete','self-delete')) AS deletions` as Record<string,number>[];
  return NextResponse.json({...data,version:LEGAL_VERSION},{headers:{'Cache-Control':'no-store'}});
 }catch{return NextResponse.json({error:'Consulta indisponível'},{status:500});}
}
