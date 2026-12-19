import {tmdb,mapTitle} from '@/lib/tmdb';
const norm=(v:string)=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
export async function identifyTitle(entry:Record<string,unknown>,cache:Map<string,Promise<any>>){
 const query=String(entry.group||'').trim().slice(0,200);if(!query)return {state:'Revisar'};
 const series=entry.type==='SERIES';const key='identify:'+JSON.stringify([query,series]);
 let task=cache.get(key);if(!task){task=tmdb(series?'search/tv':'search/multi',{query,include_adult:'false'}).then(data=>(data.results||[]).filter((x:any)=>series||['movie','tv'].includes(x.media_type)).map((x:any)=>mapTitle(x,series||x.media_type==='tv'?'SERIES':'MOVIE')));cache.set(key,task);task.catch(()=>{if(cache.get(key)===task)cache.delete(key);});}
 const matches=await task;const exact=matches.filter((x:any)=>[x.name,x.originalName||''].some(v=>norm(v)===norm(query)));
 // Suggestions only: do not approve or import automatically.
 return {matches:matches.slice(0,10),state:exact.length===1?'Revisar associação TMDB':matches.length?'Revisar':'Não encontrado',decision:'Pendente'};
}
