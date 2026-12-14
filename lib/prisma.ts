import { PrismaClient } from '@prisma/client';
import { AsyncLocalStorage } from 'node:async_hooks';
import { resolve } from 'node:path';
import { mkdirSync } from 'node:fs';
const g=globalThis as unknown as {lfMain?:PrismaClient;lfScope?:AsyncLocalStorage<PrismaClient>;lfClients?:Map<string,PrismaClient>};
export const main=g.lfMain??=new PrismaClient();
export const scope=g.lfScope??=new AsyncLocalStorage<PrismaClient>();
const clients=g.lfClients??=new Map<string,PrismaClient>();
export function accountDb(id:string){if(id==='owner')return main;if(!/^[a-f0-9]{32}$/.test(id))throw Error('Conta inválida');let db=clients.get(id);if(!db){const dir=resolve(process.cwd(),'prisma','accounts');mkdirSync(dir,{recursive:true});db=new PrismaClient({datasourceUrl:'file:'+resolve(dir,id+'.db').replace(/\\/g,'/')});clients.set(id,db);}return db;}
export const prisma=new Proxy({} as PrismaClient,{get(_,key){const db=scope.getStore();if(!db)throw Error('Sessão obrigatória');const value=Reflect.get(db,key,db);return typeof value==='function'?value.bind(db):value;}});
