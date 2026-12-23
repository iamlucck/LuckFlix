import {tmdb,mapTitle} from '@/lib/tmdb';
const norm=(v:string)=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
type SearchTitle=Parameters<typeof mapTitle>[0] & {media_type?:string};
export type IdentifyCache=Map<string,Promise<ReturnType<typeof mapTitle>[]>>;
export async function identifyTitle(entry:Record<string,unknown>,cache:IdentifyCache){
 const query=String(entry.group||'').trim().slice(0,200);if(!query)return {state:'Revisar'};
 const series=entry.type==='SERIES';const key='identify:'+JSON.stringify([query,series]);
 let task=cache.get(key);if(!task){task=tmdb(series?'search/tv':'search/multi',{query,include_adult:'false'}).then(data=>(data.results||[]).filter((x:SearchTitle)=>series||(x.media_type==='movie'||x.media_type==='tv')).map((x:SearchTitle)=>mapTitle(x,series||x.media_type==='tv'?'SERIES':'MOVIE')));cache.set(key,task);task.catch(()=>{if(cache.get(key)===task)cache.delete(key);});}
 const matches=await task;const exact=matches.filter((x)=>[x.name,x.originalName||''].some(v=>norm(v)===norm(query)));
 // Suggestions only: do not approve or import automatically.
 return {matches:matches.slice(0,10),state:exact.length===1?'Revisar associação TMDB':matches.length?'Revisar':'Não encontrado',decision:'Pendente'};
}
