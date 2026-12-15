import { main } from './prisma';
import { createHash } from 'node:crypto';
const digest=(s:string)=>createHash('sha256').update(s).digest('hex');
import { headers } from 'next/headers';
// Only trust the platform-provided address on Vercel. Else use a shared bucket.
export async function clientKey(){
 const h=await headers();
 const ip=process.env.VERCEL==='1'?h.get('x-vercel-forwarded-for')?.split(',')[0]?.trim():undefined;
 return digest(ip && ip.length<=64 ? ip : 'shared');
}
export async function rateLimit(key:string,limit:number,seconds=60){
 const bucket=Math.floor(Date.now()/(seconds*1000));
 const id='security54:'+key;
 const rows=await main.$queryRaw<{n:number}[]>`INSERT INTO public.lfloginrate(id,bucket,n) VALUES (${id},${bucket},1) ON CONFLICT(id) DO UPDATE SET n=CASE WHEN lfloginrate.bucket=excluded.bucket THEN LEAST(lfloginrate.n,1000000)+1 ELSE 1 END,bucket=excluded.bucket RETURNING n`;
 return rows[0].n<=limit;
}
