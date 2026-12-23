import {NextRequest,NextResponse} from 'next/server';
import {tmdb} from '@/lib/tmdb';
import {current} from '@/lib/auth';
import {main,accountSchema} from '@/lib/prisma';
export async function GET(req:NextRequest){
 // Resolve request authentication before the application-data error boundary.
 const u=await current();if(!u)return NextResponse.json({error:'Sessão inválida'},{status:401});
 try{
 const following=req.nextUrl.searchParams.get('following')==='1';
 const rows=await main.$queryRaw<{id:string;actor:string;event:string;title:string;score:number|null;at:Date}[]>`SELECT n.id::text id,n.actor,n.event,n.title,n.score,n.at,coalesce(nullif(trim(a.displayname),''),'Membro') name,a.username,a.avataricon,a.avatarcolor,CASE WHEN a.id='owner' THEN 'founder' WHEN a.role='admin' THEN 'admin' WHEN a.betatester THEN 'beta' ELSE 'member' END memberbadge FROM public.lfnotification n JOIN public.lfaccount a ON a.id=n.actor WHERE a.active=1 AND n.event IN ('review','comment','view') AND (n.event<>'view' OR a.share_views) AND (NOT ${following} OR n.actor=${u.id} OR EXISTS(SELECT 1 FROM public.lffollow f WHERE f.follower=${u.id} AND f.followed=n.actor)) ORDER BY n.at DESC,n.id DESC LIMIT 100`;
 const titles=new Map<string,{name:string;tmdbid:number;kind:string;poster:string|null;watched:boolean;synopsis:string|null;year:number|null}[]>();
 // Limit concurrent lookups to two, matching the default shared DB pool.
 const actors=[...new Set(rows.map(r=>r.actor))];
 for(let offset=0;offset<actors.length;offset+=2){
 await Promise.all(actors.slice(offset,offset+2).map(async actor=>{
 try {
 const schema=accountSchema(actor);
 const names=[...new Set(rows.filter(r=>r.actor===actor).map(r=>r.title))];
 const found=await main.$queryRawUnsafe<{name:string;tmdbid:number;kind:string;poster:string|null;watched:boolean;synopsis:string|null;year:number|null}[]>(`SELECT t.name,t."tmdbId" tmdbid,t.type::text kind,t."posterPath" poster,t.synopsis,t."releaseYear" AS "year",(EXISTS(SELECT 1 FROM "${schema}"."WatchHistory" w WHERE w."titleId"=t.id) OR EXISTS(SELECT 1 FROM "${schema}"."EpisodeWatch" w JOIN "${schema}"."Episode" e ON e.id=w."episodeId" JOIN "${schema}"."Season" s ON s.id=e."seasonId" WHERE s."titleId"=t.id)) watched FROM "${schema}"."Title" t WHERE t.name IN (SELECT jsonb_array_elements_text($1::jsonb))`,JSON.stringify(names));
 titles.set(actor,found);
 } catch (error) { console.warn("[community/activity] title lookup failed", error instanceof Error ? error.message : String(error)); }
 }));
 }
 const reviews=await main.$queryRaw<{accountid:string;kind:string;tmdbid:number;score:number;comment:string;spoiler:boolean}[]>`SELECT accountid,kind,tmdbid,score,comment,spoiler FROM public.lfreview WHERE accountid IN (SELECT jsonb_array_elements_text(${JSON.stringify([...new Set(rows.map(r=>r.actor))])}::jsonb))`;
 const progressRows=await main.$queryRaw<{id:string;name:string;username:string;avataricon:string;avatarcolor:string;memberbadge:string}[]>`SELECT a.id,a.displayname name,a.username,a.avataricon,a.avatarcolor,CASE WHEN a.id='owner' THEN 'founder' WHEN a.role='admin' THEN 'admin' WHEN a.betatester THEN 'beta' ELSE 'member' END memberbadge FROM public.lfaccount a WHERE a.active=1 AND a.share_views AND (NOT ${following} OR a.id=${u.id} OR EXISTS(SELECT 1 FROM public.lffollow f WHERE f.follower=${u.id} AND f.followed=a.id))`;
 type Progress={seen:number;total:number;season:number;episode:number};
 const progress=new Map<string,Progress>();
 const seriesActivities=[];
 for(let offset=0;offset<progressRows.length;offset+=2){
 const batch=await Promise.all(progressRows.slice(offset,offset+2).map(async ({id:actor,...author})=>{
 try {
 const schema=accountSchema(actor);
 const items=await main.$queryRawUnsafe<{tmdbid:number;title:string;poster:string;year:number;seen:number;total:number;season:number;episode:number;at:Date}[]>(`WITH watched AS (SELECT "episodeId",max("createdAt") at FROM "${schema}"."EpisodeWatch" GROUP BY "episodeId"), episodes AS (SELECT s."titleId",s.number season,e.number episode,w.at FROM "${schema}"."Season" s JOIN "${schema}"."Episode" e ON e."seasonId"=s.id LEFT JOIN watched w ON w."episodeId"=e.id WHERE s.number>0 AND (e."airDate" IS NULL OR e."airDate"<=now())), counts AS (SELECT "titleId",count(*)::int total,count(at)::int seen,max(at) at FROM episodes GROUP BY "titleId" HAVING count(at)>0) SELECT t."tmdbId" tmdbid,t.name title,t."posterPath" poster,t."releaseYear" AS "year",c.seen,c.total,c.at,l.season,l.episode FROM counts c JOIN "${schema}"."Title" t ON t.id=c."titleId" JOIN LATERAL (SELECT season,episode FROM episodes e WHERE e."titleId"=t.id AND e.at IS NOT NULL ORDER BY e.at DESC,season DESC,episode DESC LIMIT 1) l ON true WHERE t.type='SERIES' AND t."tmdbId" IS NOT NULL ORDER BY c.at DESC LIMIT 100`);
 return {actor,author,items};
 } catch (error) { console.warn("[community/activity] series progress lookup failed", error instanceof Error ? error.message : String(error)); return null; }
 }));
 for(const result of batch){
 if(!result)continue;
 const {actor,author,items}=result;
 for(const item of items){const {seen,total,season,episode,...title}=item;const value={seen,total,season,episode};progress.set(actor+':'+item.tmdbid,value);seriesActivities.push({...author,...title,actor,name:author.name?.trim()||'Membro',id:'series-'+actor+'-'+item.tmdbid,event:'view',kind:'SERIES',progress:value});}
 }
 }
 const visible=[];
 const reviewKeys=new Set<string>();
 type SearchItem={id:number;media_type:string;title?:string;name?:string;poster_path:string|null;overview:string|null;release_date?:string;first_air_date?:string};
 const searches=new Map<string,Promise<{results?:SearchItem[]}|null>>();
 for(const {actor,...r} of rows){
 const matches=(titles.get(actor)||[]).filter(t=>t.name===r.title);
 let t=r.event==='view'?matches.find(t=>t.watched):matches.length===1?matches[0]:undefined;
 if(r.event==='view'&&!t)continue;
 let review=reviews.find(v=>v.accountid===actor&&v.tmdbid===t?.tmdbid&&v.kind===t?.kind);
 if(r.event!=='view'&&!review){
 const candidates=reviews.filter(v=>v.accountid===actor);
 if(!candidates.length)continue;
 if(!searches.has(r.title))searches.set(r.title,tmdb('search/multi',{query:r.title}).catch(()=>null));
 const data=await searches.get(r.title);
 const norm=(v:string)=>v.trim().toLocaleLowerCase('pt-BR');
 const found=(data?.results||[]).filter((x:SearchItem)=>['movie','tv'].includes(x.media_type)&&norm(x.title||x.name||'')===norm(r.title)).flatMap((x:SearchItem)=>candidates.filter(v=>v.tmdbid===x.id&&v.kind===(x.media_type==='movie'?'MOVIE':'SERIES')).map(v=>({v,x})));
 if(found.length===1){const {v,x}=found[0];review=v;t={name:r.title,tmdbid:v.tmdbid,kind:v.kind,poster:x.poster_path,watched:false,synopsis:x.overview,year:Number((x.release_date||x.first_air_date||'').slice(0,4))||null};}
 }
 if(r.event==='view'&&t?.kind==='SERIES'&&progress.has(actor+':'+t.tmdbid))continue;
 if(r.event!=='view'&&!review)continue;
 if(r.event!=='view'&&review){
 const hasScore=review.score!=null;
 const hasComment=Boolean(review.comment?.trim());
 if(!hasScore&&!hasComment)continue;
 const key=JSON.stringify([actor,review.kind,review.tmdbid]);
 if(reviewKeys.has(key))continue;
 reviewKeys.add(key);
 visible.push({...r,actor,id:'review-'+actor+'-'+review.kind+'-'+review.tmdbid,event:hasScore&&hasComment?'review_comment':hasScore?'review':'comment',score:hasScore?review.score:null,comment:hasComment?review.comment:undefined,spoiler:review.spoiler,poster:t?.poster,tmdbid:review.tmdbid,kind:review.kind,synopsis:t?.synopsis,year:t?.year,progress:review.kind==='SERIES'?progress.get(actor+':'+review.tmdbid):undefined});
 continue;
 }
 visible.push({...r,actor,progress:t?.kind==='SERIES'?progress.get(actor+':'+t.tmdbid):undefined,score:r.event==='review'?review?.score:r.score,comment:r.event==='comment'?review?.comment:undefined,spoiler:review?.spoiler,poster:t?.poster,tmdbid:t?.tmdbid,kind:t?.kind,synopsis:t?.synopsis,year:t?.year});
 }
 const selected=[...visible,...seriesActivities].sort((a,b)=>new Date(b.at).getTime()-new Date(a.at).getTime()).slice(0,100);
 const unique=new Map(selected.map(a=>[String(a.id),a]));
 const candidates=[...unique.values()].filter(a=>a.tmdbid&&a.kind).map(a=>({activitykey:String(a.id),accountid:a.actor,kind:a.kind,tmdbid:a.tmdbid,title:a.title,activityview:a.event==='view'}));
 const payload=JSON.stringify(candidates);
 await main.$executeRaw`INSERT INTO public.lfpost(accountid,kind,tmdbid,title,body,activitykey,activityview) SELECT accountid,kind,tmdbid,title,'',activitykey,activityview FROM jsonb_to_recordset(${payload}::jsonb) AS x(accountid text,kind text,tmdbid integer,title text,activitykey text,activityview boolean) ON CONFLICT(activitykey) DO NOTHING`;
 const counts=await main.$queryRaw<{activitykey:string;id:number;liked:boolean;likes:number;comments:number}[]>`SELECT p.activitykey,p.id,EXISTS(SELECT 1 FROM public.lfpostlike WHERE postid=p.id AND accountid=${u.id}) liked,(SELECT reaction FROM public.lfpostlike WHERE postid=p.id AND accountid=${u.id}) reaction,(SELECT count(*)::int FROM public.lfpostlike l JOIN public.lfaccount x ON x.id=l.accountid AND x.active=1 WHERE l.postid=p.id) likes,(SELECT count(*)::int FROM public.lfpostcomment c JOIN public.lfaccount x ON x.id=c.accountid AND x.active=1 WHERE c.postid=p.id) comments FROM public.lfpost p WHERE p.activitykey IN (SELECT activitykey FROM jsonb_to_recordset(${payload}::jsonb) AS x(activitykey text))`;
 const byKey=new Map(counts.map(({activitykey,...c})=>[activitykey,c]));
 const enriched=[...unique.values()].map(a=>{const c=byKey.get(String(a.id));return c?{...a,interaction:{...c,accountid:a.actor,self:a.actor===u.id}}:a;});
 return NextResponse.json({rows:enriched},{headers:{'Cache-Control':'private, no-store'}});
 }catch(error){console.error('[community/activity] request failed',error instanceof Error ? error.message : String(error));return NextResponse.json({error:'Atividades indisponíveis'},{status:503});}
}
