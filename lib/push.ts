import {createPrivateKey, sign, createECDH, randomBytes, hkdfSync, createCipheriv} from 'node:crypto';
import {main} from './prisma';
function envValue(name:string){return (process.env[name]||'').trim().replace(/^(["'])(.*)\1$/,'$2').trim();}
export function pushDiagnostics(){
 const key=envValue('LUCKFLIX_VAPID_PUBLIC_KEY'),secret=envValue('LUCKFLIX_VAPID_PRIVATE_KEY'),subject=envValue('LUCKFLIX_VAPID_SUBJECT');
 const issues:string[]=[]; const pub=Buffer.from(key,'base64url'),priv=Buffer.from(secret,'base64url');
 if(!/^[A-Za-z0-9_-]+={0,2}$/.test(key)||pub.length!==65||pub[0]!==4)issues.push('LUCKFLIX_VAPID_PUBLIC_KEY ausente ou inválida');
 if(!/^[A-Za-z0-9_-]+={0,2}$/.test(secret)||priv.length!==32)issues.push('LUCKFLIX_VAPID_PRIVATE_KEY ausente ou inválida');
 if(!/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/.test(subject))issues.push('LUCKFLIX_VAPID_SUBJECT deve conter mailto: seguido de um e-mail válido');
 if(!issues.length){try{const ec=createECDH('prime256v1');ec.setPrivateKey(priv);if(!ec.getPublicKey().equals(pub))issues.push('As chaves VAPID não pertencem ao mesmo par');}catch{issues.push('Par VAPID inválido');}}
 return {configured:!issues.length,issues};
}
export function pushConfig(){if(!pushDiagnostics().configured)return null;return {key:Buffer.from(envValue('LUCKFLIX_VAPID_PUBLIC_KEY'),'base64url').toString('base64url'),secret:Buffer.from(envValue('LUCKFLIX_VAPID_PRIVATE_KEY'),'base64url').toString('base64url'),subject:envValue('LUCKFLIX_VAPID_SUBJECT')};}
export function validEndpoint(value:unknown):value is string {if(typeof value!=='string'||value.length>2048)return false;try{const u=new URL(value);return u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&!u.hash&&(['fcm.googleapis.com','updates.push.services.mozilla.com','web.push.apple.com'].includes(u.hostname)||u.hostname.endsWith('.push.apple.com')||u.hostname.endsWith('.notify.windows.com'));}catch{return false;}}
export async function sendPush(endpoint:string, keys?:{p256dh:string;auth:string}, event="test", custom?:{title:string;body:string}){const cfg=pushConfig();if(!cfg||!validEndpoint(endpoint))return false;const pub=Buffer.from(cfg.key,'base64url');const privateKey=createPrivateKey({format:'jwk',key:{kty:'EC',crv:'P-256',x:pub.subarray(1,33).toString('base64url'),y:pub.subarray(33).toString('base64url'),d:cfg.secret}});const encode=(x:unknown)=>Buffer.from(JSON.stringify(x)).toString('base64url');const data=encode({typ:'JWT',alg:'ES256'})+'.'+encode({aud:new URL(endpoint).origin,exp:Math.floor(Date.now()/1000)+3600,sub:cfg.subject});const token=data+'.'+sign('sha256',Buffer.from(data),{key:privateKey,dsaEncoding:'ieee-p1363'}).toString('base64url');if(!keys)return false;
const receiver=Buffer.from(keys.p256dh,'base64url'), auth=Buffer.from(keys.auth,'base64url');
if(receiver.length!==65||auth.length!==16)return false;
const ecdh=createECDH('prime256v1');const sender=ecdh.generateKeys();const shared=ecdh.computeSecret(receiver);const salt=randomBytes(16);
const hk=(secret:Buffer,s:Buffer,info:Buffer,n:number)=>Buffer.from(hkdfSync('sha256',secret,s,info,n));
const ikm=hk(shared,auth,Buffer.concat([Buffer.from('WebPush: info\0'),receiver,sender]),32);
const cek=hk(ikm,salt,Buffer.from('Content-Encoding: aes128gcm\0'),16),nonce=hk(ikm,salt,Buffer.from('Content-Encoding: nonce\0'),12);
const cipher=createCipheriv('aes-128-gcm',cek,nonce);const payload=Buffer.from(JSON.stringify({title:custom?.title||'LuckFlix',body:custom?.body||(event==='test'?'Notificação de teste.':'Você tem uma nova interação na comunidade.'),tag:'luckflix-'+event}));
const encrypted=Buffer.concat([cipher.update(Buffer.concat([payload,Buffer.from([2])])),cipher.final(),cipher.getAuthTag()]);const header=Buffer.alloc(5);header.writeUInt32BE(4096);header[4]=sender.length;
const body=Buffer.concat([salt,header,sender,encrypted]);
const r=await fetch(endpoint,{method:'POST',headers:{Authorization:`vapid t=${token}, k=${cfg.key}`,TTL:'300',Urgency:'normal','Content-Encoding':'aes128gcm','Content-Type':'application/octet-stream'},body,redirect:'error',signal:AbortSignal.timeout(5000)});if(r.status===404||r.status===410)await main.$executeRaw`DELETE FROM public.lfpushdevice WHERE endpoint=${endpoint}`;return r.ok;}
export async function notifySocial(account:string,event:string){if(!["like","comment","reply","mention","commentlike"].includes(event))return;try{const rules=await main.$queryRaw<{enabled:boolean}[]>`SELECT enabled FROM public.lfpushrule WHERE event=${event}`;if(rules[0]?.enabled===false)return;const rows=await main.$queryRaw<{endpoint:string;p256dh:string;auth:string}[]>`SELECT d.endpoint,d.p256dh,d.auth FROM public.lfpushdevice d JOIN public.lfsession s ON s.token=d.sessiontoken AND s.accountid=d.accountid JOIN public.lfaccount a ON a.id=d.accountid WHERE d.accountid=${account} AND a.active=1 AND NOT a.pending AND s.expires>${Date.now()} AND CASE WHEN ${event}='follow' THEN d.followers ELSE d.social END LIMIT 10`;await Promise.allSettled(rows.map(r=>sendPush(r.endpoint,r,event)));}catch{console.warn('[push] entrega social indisponível');}}
