import { PrismaClient } from '@prisma/client';
import { AsyncLocalStorage } from 'node:async_hooks';
const g=globalThis as unknown as {lfMain?:PrismaClient;lfScope?:AsyncLocalStorage<PrismaClient>;lfClients?:Map<string,PrismaClient>};
export function accountSchema(id:string){if(id==='owner')return 'lf_owner';if(!/^[a-f0-9]{32}$/.test(id))throw Error('Conta inválida');return 'lf_'+id;}
function url(schema:string){const u=new URL(process.env.DATABASE_URL!);u.searchParams.set('schema',schema);const raw=process.env.LUCKFLIX_DB_CONNECTION_LIMIT; const limit=raw&&/^[1-9]\d*$/.test(raw)?Math.min(Number(raw),10):null; if(limit!==null)u.searchParams.set('connection_limit',String(limit));else if(!u.searchParams.has('connection_limit'))u.searchParams.set('connection_limit','2');if(!u.searchParams.has('pool_timeout'))u.searchParams.set('pool_timeout','30');return u.toString();}
export const main=g.lfMain??=new PrismaClient({datasourceUrl:url('public')});
export const scope=g.lfScope??=new AsyncLocalStorage<PrismaClient>();
const clients=g.lfClients??=new Map<string,PrismaClient>();
export function accountDb(id:string){const schema=accountSchema(id);let db=clients.get(id);if(!db){db=new PrismaClient({datasourceUrl:url(schema)});clients.set(id,db);}return db;}
export const prisma=new Proxy({} as PrismaClient,{get(_,key){const db=scope.getStore();if(!db)throw Error('Sessão obrigatória');const value=Reflect.get(db,key,db);return typeof value==='function'?value.bind(db):value;}});
