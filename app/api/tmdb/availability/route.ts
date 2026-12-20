import { protect } from "@/lib/auth";
import { NextResponse } from 'next/server';
import { tmdb } from '@/lib/tmdb';
const services = [
 {name:"Crunchyroll", aliases:["crunchyroll"]},
 {name:'Apple TV', aliases:['apple tv','apple tv+','apple tv plus']},
 {name:'Netflix', aliases:['netflix','netflix standard with ads','netflix basic with ads']},
 {name:'Prime Video', aliases:['amazon prime video','prime video','amazon prime video with ads','prime video with ads']},
 {name:'Globoplay', aliases:['globoplay','globo play']},
 {name:'Disney+', aliases:['disney plus','disney+','disney plus with ads','disney+ with ads']},
 {name:'Max', aliases:['max','hbo max','max with ads','hbo max with ads']},
];
type RawProvider={provider_name:string;logo_path?:string|null};
function filterProviders(providers:RawProvider[]){
 return services.flatMap(service=>{
  const matches=providers.filter(p=>service.aliases.includes(p.provider_name.trim().toLowerCase()));
  matches.sort((a,b)=>service.aliases.indexOf(a.provider_name.trim().toLowerCase())-service.aliases.indexOf(b.provider_name.trim().toLowerCase()));
  if(!matches.length)return [];
  const logo=matches.find(p=>p.logo_path)?.logo_path;
  return [{name:service.name,logo:logo?`https://image.tmdb.org/t/p/w92${logo}`:null}];
 });
}
async function handleGET(request: Request){
 const q=new URL(request.url).searchParams; const id=q.get('id'); const type=q.get('type');
 if(!id||!/^\d+$/.test(id)||!['MOVIE','SERIES'].includes(type??''))return NextResponse.json({error:'Título inválido'},{status:400});
 try{const data=await tmdb(`${type==='MOVIE'?'movie':'tv'}/${id}/watch/providers`); const br=data.results?.BR; const providers=[...(br?.flatrate??[]),...(br?.free??[]),...(br?.ads??[])]; return NextResponse.json({providers:filterProviders(providers)},{headers:{'Cache-Control':'no-store'}}); }catch{return NextResponse.json({error:'Disponibilidade indisponível'},{status:502});}
}

export const GET=protect(handleGET);
