import { protect } from "@/lib/auth";
import { NextResponse } from "next/server";
import { tmdb } from "@/lib/tmdb";
async function handleGET(){
 try {
  const data=await tmdb("watch/providers/movie",{language:"pt-BR",watch_region:"BR"});
  const ids:Record<string,number[]>={Netflix:[8],"Disney+":[337],Max:[1899,384],"Prime Video":[119],Globoplay:[307],"Apple TV":[350],"Paramount+":[531],Crunchyroll:[283],MUBI:[11]};
  const tv=await tmdb("watch/providers/tv",{language:"pt-BR",watch_region:"BR"}).catch(()=>({results:[]}));
  const providers=[...(data.results??[]),...(tv.results??[])] as {provider_id:number;logo_path:string}[];
  const logos:Record<string,string>={};
  for(const [name,values] of Object.entries(ids)){
   const provider=values.map(id=>providers.find(p=>p.provider_id===id)).find(Boolean);
   if(provider?.logo_path)logos[name]="https://image.tmdb.org/t/p/w185"+provider.logo_path;
  }
  return NextResponse.json(logos);
 }catch{return NextResponse.json({});}
}

export const GET=protect(handleGET);
