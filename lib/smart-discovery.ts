import { prisma } from './prisma';
import { tmdb } from './tmdb';
type Candidate={tmdbId:number;type:string;genres:number[];popularity:number};
export async function discoveryProfile(){
 const watched=await prisma.title.findMany({where:{tmdbId:{not:null},OR:[{status:{in:['WATCHED','WATCHING']}},{watchHistory:{some:{}}},{seasons:{some:{episodes:{some:{watchHistory:{some:{}}}}}}}]},select:{tmdbId:true,type:true,status:true}});
 const excluded=new Set(watched.filter(t=>t.status==='WATCHED').map(t=>`${t.type}:${t.tmdbId}`));
 const seeds=await prisma.title.findMany({where:{tmdbId:{not:null},OR:[{favorite:true},{rating:{isNot:null}},{status:{in:['WATCHED','WATCHING']}},{watchHistory:{some:{}}},{seasons:{some:{episodes:{some:{watchHistory:{some:{}}}}}}}]},orderBy:[{updatedAt:'desc'},{id:'desc'}],take:8,select:{tmdbId:true,type:true,favorite:true,rating:{select:{score:true}},updatedAt:true}});
 const weights=new Map<number,number>();
 const details=await Promise.allSettled(seeds.map(async s=>({s,d:await tmdb(`${s.type==='MOVIE'?'movie':'tv'}/${s.tmdbId}`)})));
 for(const result of details){if(result.status!=='fulfilled')continue;const {s,d}=result.value;const score=s.rating?.score;const weight=score!=null&&score<5?-1:(1+(s.favorite?1:0)+(score!=null&&score>=8?1:0)+Math.exp(-Math.max(0,Date.now()-s.updatedAt.getTime())/7776000000));for(const g of d.genres??[])if(typeof g.id==='number')weights.set(g.id,(weights.get(g.id)??0)+weight);}
 return {excluded,weights,personalized:[...weights.values()].some(w=>w>0)};
}
export function rankDiscovery<T extends Candidate>(items:T[],profile:Awaited<ReturnType<typeof discoveryProfile>>,limit:number):T[]{
 const pool=items.filter(t=>!profile.excluded.has(`${t.type}:${t.tmdbId}`));
 const popular=[...pool].sort((a,b)=>b.popularity-a.popularity);
 if(!profile.personalized)return popular.slice(0,limit);
 const max=Math.max(1,...popular.map(t=>Math.log1p(Math.max(0,t.popularity))));
 const weightMax=Math.max(1,...Array.from(profile.weights.values(),Math.abs));
 const score=(t:T)=>0.65*(t.genres.reduce((sum,g)=>sum+(profile.weights.get(g)??0),0)/Math.max(1,t.genres.length)/weightMax)+0.35*Math.log1p(Math.max(0,t.popularity))/max;
 const ranked=[...pool].sort((a,b)=>score(b)-score(a));
 const selected=ranked.slice(0,Math.ceil(limit*2/3));const keys=new Set(selected.map(t=>`${t.type}:${t.tmdbId}`));
 return [...selected,...popular.filter(t=>!keys.has(`${t.type}:${t.tmdbId}`))].slice(0,limit);
}
