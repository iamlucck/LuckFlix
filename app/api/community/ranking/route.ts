import {NextRequest,NextResponse} from 'next/server';
import {current} from '@/lib/auth';
import {main,accountSchema} from '@/lib/prisma';
import {tmdb,mapTitle,type MediaType} from '@/lib/tmdb';
export async function GET(req:NextRequest){try{
 if(!await current())return NextResponse.json({error:'Sessão inválida'},{status:401});
 const days=Number(req.nextUrl.searchParams.get('days'));const since=new Date(days===7||days===30||days===365?Date.now()-days*86400000:0);
 const reviews=await main.$queryRaw<{kind:MediaType;tmdbid:number;reviews:number;score:number;comments:number}[]>`SELECT kind,tmdbid,count(*)::int reviews,avg(score)::float8 score,count(*) FILTER (WHERE comment<>'')::int comments FROM public.lfreview r JOIN public.lfaccount a ON a.id=r.accountid WHERE a.active=1 AND NOT a.pending AND r.updatedat>=${since} GROUP BY kind,tmdbid`;
 const accounts=await main.$queryRaw<{id:string}[]>`SELECT id FROM public.lfaccount WHERE active=1 AND NOT pending AND share_views`;
 type Row={kind:MediaType;tmdbid:number;reviews:number;score:number;comments:number;views:number;members:number};const rows=new Map<string,Row>();
 for(const r of reviews)rows.set(`${r.kind}:${r.tmdbid}`,{...r,views:0,members:0});
 for(const a of accounts){const s=accountSchema(a.id);const views=await main.$queryRawUnsafe<{kind:MediaType;tmdbid:number;views:number}[]>(`SELECT t.type::text kind,t."tmdbId" tmdbid,count(*)::int views FROM "${s}"."WatchHistory" w JOIN "${s}"."Title" t ON t.id=w."titleId" WHERE t."tmdbId" IS NOT NULL AND coalesce(w."watchedAt",w."createdAt") >= $1 GROUP BY t.type,t."tmdbId"`,since);for(const v of views){const k=`${v.kind}:${v.tmdbid}`;const r=rows.get(k)??{...v,views:0,members:0,reviews:0,score:0,comments:0};r.views+=v.views;r.members++;rows.set(k,r);}}
 const metric=req.nextUrl.searchParams.get('metric');const rank=(r:Row)=>metric==='reviews'?r.reviews:metric==='score'?r.score:metric==='comments'?r.comments:metric==='members'?r.members:metric==='highlights'?r.views+r.reviews*2:r.views;
 const sorted=[...rows.values()].filter(r=>rank(r)>0).sort((a,b)=>rank(b)-rank(a)||b.reviews-a.reviews||a.tmdbid-b.tmdbid);const page=Math.max(1,Math.min(1000,Number(req.nextUrl.searchParams.get('page'))||1));const batch=sorted.slice((page-1)*20,page*20);
 const results=[];for(let i=0;i<batch.length;i+=5){results.push(...await Promise.all(batch.slice(i,i+5).map(async r=>{try{const d=await tmdb(`${r.kind==='MOVIE'?'movie':'tv'}/${r.tmdbid}`);const genres=(d.genres??[]).map((g:{name:string})=>g.name);const category=r.kind==='MOVIE'?'Filmes':(d.genres??[]).some((g:{id:number})=>g.id===10766)?'Novelas':'Séries';if(r.kind==='SERIES'&&d.origin_country?.includes('KR'))genres.push('Doramas');if(d.original_language==='ja'&&genres.includes('Animação'))genres.push('Animes');return {...r,...mapTitle(d,r.kind),genres,category};}catch{return {...r,tmdbId:r.tmdbid,type:r.kind,name:`TMDB #${r.tmdbid}`,genres:[],category:r.kind==='MOVIE'?'Filmes':'Séries'};}})));}
 return NextResponse.json({results,total:sorted.length},{headers:{'Cache-Control':'no-store'}});
 }catch{return NextResponse.json({error:'Ranking indisponível'},{status:500});}}
