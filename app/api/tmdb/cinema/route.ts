import {protect} from '@/lib/auth';
import {tmdb,mapTitle} from '@/lib/tmdb';
import {NextResponse} from 'next/server';
async function handleGET(request:Request){
 try{
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo'}).format(new Date());
 const yearParam=new URL(request.url).searchParams.get('year');
 if(yearParam){
 const year=Number(yearParam),current=Number(today.slice(0,4));
 if(!Number.isInteger(year)||year<current||year>current+1)return NextResponse.json({error:'Ano inválido.'},{status:400});
 const start=year===current?today:`${year}-01-01`,end=`${year}-12-31`;
 const pages=await Promise.all([1,2,3].map(page=>tmdb('discover/movie',{region:'BR',sort_by:'popularity.desc',with_release_type:'2|3','release_date.gte':start,'release_date.lte':end,include_adult:'false',page:String(page)})));
 const list={results:pages.flatMap(p=>p.results??[])};
 const results=await Promise.all((list.results??[]).slice(0,60).map(async(item:Parameters<typeof mapTitle>[0])=>{try{const detail=await tmdb(`movie/${item.id}`,{append_to_response:'release_dates'});const runtime=Number(detail.runtime??0);if(runtime>0&&runtime<60)return null;const dates=(detail.release_dates?.results??[]).find((r:{iso_3166_1:string})=>r.iso_3166_1==='BR')?.release_dates??[];const date=dates.filter((r:{type:number})=>[2,3].includes(r.type)).map((r:{release_date:string})=>r.release_date.slice(0,10)).sort()[0];if(!date||date<=today||date<start||date>end)return null;return {...mapTitle({...item,runtime},'MOVIE'),cinemaDate:date,cinemaPopularity:Number((item as {popularity?:number}).popularity??0),cinemaStatus:'UPCOMING'}}catch{return null}}));
 return NextResponse.json({results:results.filter(Boolean)});
 }
 const future=new Date(Date.now()+90*86400000).toISOString().slice(0,10);
 const past=new Date(Date.now()-29*86400000).toISOString().slice(0,10);
 const lists=await Promise.all([past,today].map((start,i)=>tmdb('discover/movie',{region:'BR',sort_by:'popularity.desc',with_release_type:'2|3','release_date.gte':start,'release_date.lte':i?future:today,include_adult:'false'})));
 const seen=new Set<number>();
 const groups=await Promise.all(lists.map(async (list,i)=>{
 const candidates=await Promise.all((list.results??[]).slice(0,20).map(async (item:Parameters<typeof mapTitle>[0])=>{
 try{const detail=await tmdb(`movie/${item.id}`,{append_to_response:'release_dates'});const runtime=Number(detail.runtime??0);if((runtime>0&&runtime<60)||(!i&&runtime<=0))return null;const dates=(detail.release_dates?.results??[]).find((r:{iso_3166_1:string})=>r.iso_3166_1==='BR')?.release_dates??[];const date=dates.filter((r:{type:number})=>[2,3].includes(r.type)).map((r:{release_date:string})=>r.release_date.slice(0,10)).sort()[0];if(!date|| (i?date<=today||date>future:date<past||date>today))return null;return {...mapTitle({...item,runtime},'MOVIE'),cinemaDate:date,cinemaStatus:i?'UPCOMING':'NOW'};}catch{return null;}
 }));return candidates.filter(Boolean);
 }));
 const results=[];for(let j=0;j<Math.max(groups[0].length,groups[1].length);j++){for(const group of groups){const item=group[j];if(item&&!seen.has(item.tmdbId)){seen.add(item.tmdbId);results.push(item)}}}
 return NextResponse.json({results});
 }catch{return NextResponse.json({error:'Catálogo de cinema indisponível.'},{status:502})}
}
export const GET=protect(handleGET);
