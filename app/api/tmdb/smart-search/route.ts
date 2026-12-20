import {protect} from '@/lib/auth';
import {NextRequest,NextResponse} from 'next/server';
import {tmdb,mapTitle} from '@/lib/tmdb';
import {discoveryProfile,rankDiscovery} from '@/lib/smart-discovery';
function title(t:any){const type=t.media_type==='movie'?'MOVIE':'SERIES';return {...mapTitle(t,type),kind:'title',genres:t.genre_ids??[],isSoap:type==='SERIES'&&(t.genre_ids??[]).includes(10766),popularity:t.popularity??0};}
function person(t:any){return {kind:'person',id:t.id,name:t.name,posterPath:t.profile_path,department:t.known_for_department,popularity:t.popularity??0};}
async function handleGET(req:NextRequest){const q=req.nextUrl.searchParams;const id=q.get('person');const discover=q.get('discover');const query=(q.get('query')??'').trim();const page=Number(q.get('page')??1);if(discover?!['Todos','Filmes','Séries','Novelas','Animes'].includes(discover):id?!/^\d{1,10}$/.test(id):query.length<2||query.length>150||!Number.isInteger(page)||page<1||page>500)return NextResponse.json({error:'Pesquisa inválida'},{status:400});try{if(discover){
 const profile=await discoveryProfile().catch(()=>({excluded:new Set<string>(),weights:new Map<number,number>(),personalized:false}));
 const groups=discover==='Todos'?['Filmes','Séries','Novelas','Animes']:[discover];
 const lists=await Promise.all(groups.map(async group=>{
 const movie=group==='Filmes';const params:Record<string,string>={sort_by:'popularity.desc',include_adult:'false',page:'1'};
 if(group==='Animes'){params.with_genres='16';params.with_original_language='ja';}
 if(group==='Novelas')params.with_genres='10766';
 if(group==='Séries')params.without_genres='10766';
 const pages=await Promise.all([tmdb(`discover/${movie?'movie':'tv'}`,params),tmdb(`discover/${movie?'movie':'tv'}`,{...params,page:'2'}).catch(()=>({results:[]}))]);
 const d={results:[...new Map<number,any>(pages.flatMap(p=>p.results??[]).map((t:any)=>[t.id,t])).values()]};
 return rankDiscovery((d.results??[]).filter((t:any)=>!t.adult).map((t:any)=>title({...t,media_type:movie?'movie':'tv'})).filter((t:any)=>group==='Filmes'||(group==='Animes'?t.isAnime:group==='Novelas'?t.isSoap&&!t.isAnime:!t.isAnime&&!t.isSoap)),profile,discover==='Todos'?3:12);
 }));return NextResponse.json({results:lists.flat(),totalPages:1,personalized:profile.personalized},{headers:{'Cache-Control':'private, no-store'}});
 }if(id){const d=await tmdb(`person/${id}`,{append_to_response:'combined_credits'});const credits:any[]=[...(d.combined_credits?.cast??[]),...(d.combined_credits?.crew??[])].filter(t=>['movie','tv'].includes(t.media_type)&&!t.adult);const unique=Array.from(new Map<string,any>(credits.map(t=>[`${t.media_type}-${t.id}`,t])).values());return NextResponse.json({person:person(d),biography:d.biography,results:unique.sort((a,b)=>(b.popularity??0)-(a.popularity??0)).slice(0,100).map(title)});}const d=await tmdb('search/multi',{query,page:String(page),include_adult:'false'});return NextResponse.json({results:(d.results??[]).filter((t:any)=>!t.adult&&['movie','tv','person'].includes(t.media_type)).map((t:any)=>t.media_type==='person'?person(t):title(t)),totalPages:Math.min(500,d.total_pages??1)});}catch{return NextResponse.json({error:'Busca temporariamente indisponível'},{status:502});}}
export const GET=protect(handleGET);
