import { NextRequest, NextResponse } from 'next/server';
import { current, sameOrigin, verify, logout } from '@/lib/auth';
import { main, accountSchema } from '@/lib/prisma';
const json=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'no-store'}});
export async function POST(req:NextRequest){
 try {
  const u=await current(true); if(!u||!await sameOrigin())return json({error:'Acesso negado'},403);
  const b=await req.json(); if(!['export','delete'].includes(b.action)||typeof b.password!=='string'||b.password.length>256)return json({error:'Solicitação inválida'},400);
  const rate=await main.$queryRaw<{n:number}[]>`INSERT INTO public.lfloginrate(id,bucket,n) VALUES (${'account-data:'+u.id},${Math.floor(Date.now()/60000)},1) ON CONFLICT(id) DO UPDATE SET n=CASE WHEN lfloginrate.bucket=excluded.bucket THEN lfloginrate.n+1 ELSE 1 END,bucket=excluded.bucket RETURNING n`;
  if(rate[0].n>5)return json({error:'Aguarde um minuto antes de tentar novamente.'},429);
  const schema=accountSchema(u.id);
  const result=await main.$transaction(async tx=>{
   const rows=await tx.$queryRaw<{password:string;role:string;active:number;pending:boolean;username:string}[]>`SELECT password,role,active,pending,username FROM public.lfaccount WHERE id=${u.id} FOR UPDATE`;
   const a=rows[0]; if(!a||a.active!==1||a.pending||!verify(b.password,a.password))return {error:'Senha incorreta ou conta indisponível.',status:403};
   if(b.action==='export'){
    const data:Record<string,unknown>={exportedAt:new Date().toISOString()};
    const tables=['Title','Platform','WatchHistory','Rating','Season','Episode','EpisodeWatch','luckfliximportmemory'];
    for(const table of tables){const r=await tx.$queryRawUnsafe<{data:string}[]>(`SELECT COALESCE(jsonb_agg(to_jsonb(t)), '[]'::jsonb)::text AS data FROM "${schema}"."${table}" t`);data[table]=JSON.parse(r[0].data);}
    const sources:Record<string,string>={profile:"SELECT to_jsonb(t)-'password' AS v FROM public.lfaccount t WHERE id=$1",reviews:'SELECT to_jsonb(t) AS v FROM public.lfreview t WHERE accountid=$1',posts:'SELECT to_jsonb(t) AS v FROM public.lfpost t WHERE accountid=$1',comments:'SELECT to_jsonb(t) AS v FROM public.lfpostcomment t WHERE accountid=$1',likes:'SELECT to_jsonb(t) AS v FROM public.lfpostlike t WHERE accountid=$1',following:'SELECT to_jsonb(t) AS v FROM public.lffollow t WHERE follower=$1',legal:'SELECT to_jsonb(t) AS v FROM public.lflegalacceptance t WHERE accountid=$1',feedback:'SELECT to_jsonb(t) AS v FROM public.lffeedback t WHERE accountid=$1',imports:'SELECT to_jsonb(t) AS v FROM public.lfimportjob t WHERE accountid=$1',importChunks:'SELECT to_jsonb(t) AS v FROM public.lfimportchunk t WHERE accountid=$1',checkpoint:'SELECT to_jsonb(t) AS v FROM public.lfimportcheckpoint t WHERE accountid=$1',backgroundJobs:'SELECT to_jsonb(t) AS v FROM public.lfbackgroundjob t WHERE accountid=$1',backgroundItems:'SELECT to_jsonb(t) AS v FROM public.lfbackgrounditem t WHERE accountid=$1',invites:"SELECT to_jsonb(t)-'codehash'-'usedby'-'createdby' AS v FROM public.lfinvite t WHERE createdby=$1"};
    for(const [key,sql] of Object.entries(sources)){const r=await tx.$queryRawUnsafe<{data:string}[]>(`SELECT COALESCE(jsonb_agg(v),'[]'::jsonb)::text AS data FROM (${sql}) s`,u.id);data[key]=JSON.parse(r[0].data);}
    return {data};
   }
   if(a.role!=='user'||u.id==='owner'||b.confirm!==a.username)return {error:'Conta protegida ou confirmação inválida.',status:400};
   const lease=await tx.$queryRaw<{busy:boolean}[]>`SELECT untilat>now() AS busy FROM public.lfbackgroundlease WHERE id=1 FOR UPDATE`;
   if(lease[0]?.busy)return {error:'Há processamento em andamento. Tente novamente em instantes.',status:409};
   await tx.$executeRaw`DELETE FROM public.lfnotification_state WHERE accountid=${u.id}`;
   await tx.$executeRaw`DELETE FROM public.lffeedback WHERE accountid=${u.id}`;
   await tx.$executeRaw`DELETE FROM public.lffeedback_reply WHERE actor=${u.id}`;
   await tx.$executeRaw`DELETE FROM public.lfsocialreport WHERE reporter=${u.id}`;
   await tx.$executeRaw`DELETE FROM public.lfinvite WHERE createdby=${u.id} AND usedat IS NULL`;
   await tx.$executeRaw`UPDATE public.lfinvite SET createdby='deleted' WHERE createdby=${u.id}`;
   await tx.$executeRaw`UPDATE public.lfinvite SET usedby=NULL WHERE usedby=${u.id}`;
   await tx.$executeRaw`UPDATE public.lfaudit SET actor=NULL WHERE actor=${u.id}`;
   await tx.$executeRaw`UPDATE public.lfaudit SET target=NULL WHERE target=${u.id}`;
   await tx.$executeRaw`DELETE FROM public.lfloginrate WHERE id=${'account-data:'+u.id}`;
   await tx.$executeRaw`DELETE FROM public.lfaccount WHERE id=${u.id} AND role='user'`;
   await tx.$executeRawUnsafe(`DROP SCHEMA "${schema}" CASCADE`);
   await tx.$executeRaw`INSERT INTO public.lfaudit(actor,action,target) VALUES (NULL,'self-delete',NULL)`;
   return {deleted:true};
  },{timeout:60000});
  if('error' in result)return json({error:result.error},result.status);
  if('deleted' in result){await logout();return json({ok:true});}
  return json(result.data);
 }catch(e){console.error('account-data',e instanceof Error?e.name:'error');return json({error:'Não foi possível concluir a operação. Tente novamente.'},500);}
}
