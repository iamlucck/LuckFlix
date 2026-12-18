import {NextRequest,NextResponse} from 'next/server';
import {current} from '@/lib/auth';
import {tmdb} from '@/lib/tmdb';
export async function GET(req:NextRequest){
 if(!await current())return NextResponse.json({}, {status:401});
 const id=req.nextUrl.searchParams.get('id')||'',kind=req.nextUrl.searchParams.get('kind');
 if(!/^\d{1,10}$/.test(id)||!['MOVIE','SERIES'].includes(kind||''))return NextResponse.json({}, {status:400});
 const path=`${kind==='MOVIE'?'movie':'tv'}/${id}`;
 const [d,p]=await Promise.all([tmdb(path).catch(()=>null),req.nextUrl.searchParams.get('rich')==='1'?tmdb(path+'/watch/providers').catch(()=>null):Promise.resolve(null)]);
 const br=p?.results?.BR;
 const providers=Object.entries({flatrate:'Assinatura',free:'Grátis',ads:'Com anúncios',rent:'Aluguel',buy:'Compra'}).flatMap(([key,label])=>(br?.[key]||[]).map((v:{provider_name:string;logo_path?:string})=>({name:v.provider_name,label,logo:v.logo_path})));
 return NextResponse.json({poster:d?.poster_path,synopsis:d?.overview,year:(d?.release_date||d?.first_air_date||'').slice(0,4),genres:(d?.genres||[]).map((g:{name:string})=>g.name),providers,availabilityKnown:!!p,link:br?.link},{headers:{'Cache-Control':'private, no-store'}});
}
