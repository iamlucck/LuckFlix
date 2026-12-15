import { main,accountDb,scope,accountSchema } from './prisma';
import { statements } from './account-schema';
import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { NextResponse } from 'next/server';
export type Account={id:string;username:string;role:string;active:number};
export const digest=(s:string)=>createHash('sha256').update(s).digest('hex');
export const hashPassword=(s:string)=>{const salt=randomBytes(16).toString('hex');return salt+':'+scryptSync(s,salt,64).toString('hex');};
export function verify(s:string,h:string){const [salt,key]=h.split(':');return !!salt&&!!key&&key.length===128&&timingSafeEqual(Buffer.from(key,'hex'),scryptSync(s,salt,64));}
export async function init(){}
export async function current(){await init();const token=(await cookies()).get('lf_session')?.value;if(!token)return null;const rows=await main.$queryRaw<Account[]>`SELECT a.id,a.username,a.role,a.active FROM public.lfaccount a JOIN public.lfsession s ON a.id=s.accountId WHERE s.token=${digest(token)} AND s.expires>${Date.now()} AND a.active=1 AND NOT a.pending`;return rows[0]??null;}
export async function session(id:string){const token=randomBytes(32).toString('hex');await main.$executeRaw`INSERT INTO public.lfsession (token,accountid,expires,lastseen,device) VALUES (${digest(token)},${id},${Date.now()+86400000*7},now(),${((await headers()).get("user-agent")||"Desconhecido").slice(0,300)})`; await main.$executeRaw`UPDATE public.lfaccount SET lastlogin=now() WHERE id=${id}`; (await cookies()).set('lf_session',token,{httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production'||process.env.LUCKFLIX_HTTPS==='1',path:'/',maxAge:604800});}
export async function logout(){const c=await cookies();const token=c.get('lf_session')?.value;if(token)await main.$executeRaw`DELETE FROM public.lfsession WHERE token=${digest(token)}`;c.delete('lf_session');}
export async function provision(id:string){const schema=accountSchema(id);await main.$transaction(async tx=>{await tx.$executeRawUnsafe(`CREATE SCHEMA "${schema}"`);await tx.$executeRawUnsafe(`REVOKE ALL ON SCHEMA "${schema}" FROM PUBLIC,anon,authenticated`);await tx.$executeRawUnsafe(`SET LOCAL search_path TO "${schema}"`);for(const sql of statements)await tx.$executeRawUnsafe(sql);},{timeout:60000});}
export async function sameOrigin(){const h=await headers();const origin=h.get('origin');if(!origin)return false;try{return new URL(origin).host===h.get('host');}catch{return false;}}
export function protect<F extends (...args:any[])=>Promise<Response>>(fn:F):F{return (async (...args:any[])=>{const user=await current();const h=await headers();if(!user||h.get('x-luckflix-account')!==user.id)return NextResponse.json({error:'Sessão inválida. Atualize a página.'},{status:401});if(h.get('sec-fetch-site')==='cross-site')return NextResponse.json({error:'Acesso negado'},{status:403});return scope.run(accountDb(user.id),()=>fn(...args));}) as F;}
