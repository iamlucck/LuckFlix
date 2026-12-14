import { main,accountDb,scope } from './prisma';
import { statements } from './account-schema';
import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { NextResponse } from 'next/server';
export type Account={id:string;username:string;role:string;active:number};
const digest=(s:string)=>createHash('sha256').update(s).digest('hex');
export const hashPassword=(s:string)=>{const salt=randomBytes(16).toString('hex');return salt+':'+scryptSync(s,salt,64).toString('hex');};
export function verify(s:string,h:string){const [salt,key]=h.split(':');return !!salt&&!!key&&key.length===128&&timingSafeEqual(Buffer.from(key,'hex'),scryptSync(s,salt,64));}
export async function init(){await main.$executeRaw`CREATE TABLE IF NOT EXISTS LFAccount (id TEXT PRIMARY KEY, username TEXT UNIQUE NOT NULL, password TEXT NOT NULL, role TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1)`;await main.$executeRaw`CREATE TABLE IF NOT EXISTS LFSession (token TEXT PRIMARY KEY, accountId TEXT NOT NULL, expires INTEGER NOT NULL)`;}
export async function current(){await init();const token=(await cookies()).get('lf_session')?.value;if(!token)return null;const rows=await main.$queryRaw<Account[]>`SELECT a.id,a.username,a.role,a.active FROM LFAccount a JOIN LFSession s ON a.id=s.accountId WHERE s.token=${digest(token)} AND s.expires>${Date.now()} AND a.active=1`;return rows[0]??null;}
export async function session(id:string){const token=randomBytes(32).toString('hex');await main.$executeRaw`INSERT INTO LFSession VALUES (${digest(token)},${id},${Date.now()+86400000*7})`; (await cookies()).set('lf_session',token,{httpOnly:true,sameSite:'strict',secure:process.env.LUCKFLIX_HTTPS==='1',path:'/',maxAge:604800});}
export async function logout(){const c=await cookies();const token=c.get('lf_session')?.value;if(token)await main.$executeRaw`DELETE FROM LFSession WHERE token=${digest(token)}`;c.delete('lf_session');}
export async function provision(id:string){const db=accountDb(id);await db.$transaction(async tx=>{for(const sql of statements)await tx.$executeRawUnsafe(sql);});}
export async function sameOrigin(){const h=await headers();const origin=h.get('origin');if(!origin)return false;try{return new URL(origin).host===h.get('host');}catch{return false;}}
export function protect<F extends (...args:any[])=>Promise<Response>>(fn:F):F{return (async (...args:any[])=>{const user=await current();const h=await headers();if(!user||h.get('x-luckflix-account')!==user.id)return NextResponse.json({error:'Sessão inválida. Atualize a página.'},{status:401});if(h.get('sec-fetch-site')==='cross-site')return NextResponse.json({error:'Acesso negado'},{status:403});return scope.run(accountDb(user.id),()=>fn(...args));}) as F;}
