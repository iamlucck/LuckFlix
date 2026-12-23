import { protect } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { tmdb, mapTitle, TmdbError } from "@/lib/tmdb";
import { z } from "zod";

async function handleGET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const parsed = z.object({ query: z.string().trim().min(1).max(200), type: z.enum(["MOVIE", "SERIES", "ALL"]), page: z.coerce.number().int().min(1).max(500) }).safeParse({ query: params.get("query"), type: params.get("type") ?? "ALL", page: params.get("page") ?? "1" });
  if (!parsed.success) return NextResponse.json({ error: "Parametros invalidos." }, { status: 400 });
  const { query, type, page } = parsed.data;
  try {
    const data = await tmdb(`search/${type === "ALL" ? "multi" : type === "MOVIE" ? "movie" : "tv"}`, { query, page: String(page), include_adult: "false" });
    const results = (data.results as (Parameters<typeof mapTitle>[0] & { media_type?: string })[]).filter(item => type !== "ALL" || item.media_type === "movie" || item.media_type === "tv").map(item => mapTitle(item, type === "ALL" ? item.media_type === "movie" ? "MOVIE" : "SERIES" : type));
    if (params.get("fuzzy") === "1" && page === 1) {
      const norm = (v:string) => v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g," ").trim().replace(/\b(?:to|tou)\b/g,"estou").replace(/^eu /,"");
      const q = norm(query);
      const distance = (a:string,b:string) => {let row=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,row[j]+1,row[j-1]+(a[i-1]===b[j-1]?0:1));row=next;}return row[b.length];};
      const score = (v:string) => {const n=norm(v);if(!n||!q)return 0;if(n===q)return 100;if(n.includes(q))return 85;const words=q.split(" ");const tokens=n.split(" ");return 65*words.filter(w=>tokens.some(t=>t===w||(w.length>=4&&distance(w,t)<=1))).length/words.length+25*(1-distance(q,n)/Math.max(q.length,n.length));};
      const rank = (x:typeof results[number]) => Math.max(score(x.name),score(x.originalName||""));
      const path = `search/${type === "ALL" ? "multi" : type === "MOVIE" ? "movie" : "tv"}`;
      if (!results.some(x=>rank(x)===100)) {
        const words=q.split(" ").filter(w=>w.length>=3);
        const variants=Array.from(new Set([q,words.slice(-2).join(" "),...words.sort((a,b)=>b.length-a.length).slice(0,2)])).filter(v=>v&&v!==query).slice(0,4);
        const extras=await Promise.allSettled(variants.map(v=>tmdb(path,{query:v,include_adult:"false"})));
        for(const extra of extras) if(extra.status==="fulfilled") for(const item of extra.value.results as (Parameters<typeof mapTitle>[0]&{media_type?:string})[]){
          if(type==="ALL"&&!['movie','tv'].includes(item.media_type||""))continue;
          const mapped=mapTitle(item,type==="ALL"?(item.media_type==="movie"?"MOVIE":"SERIES"):type);
          if(rank(mapped)>=35&&!results.some(x=>x.tmdbId===mapped.tmdbId&&x.type===mapped.type))results.push(mapped);
        }
      }
      return NextResponse.json({page:data.page,totalPages:data.total_pages,results:results.sort((a,b)=>rank(b)-rank(a)).slice(0,40)});
    }
    if (params.get("smart") === "1") {
      const normalize = (s:string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
      const exact = results.some(x=>normalize(x.name)===normalize(query)||normalize(x.originalName||"")===normalize(query));
      if (!exact) {
        const path = `search/${type === "ALL" ? "multi" : type === "MOVIE" ? "movie" : "tv"}`;
        const variants = [[query,"en-US"],[normalize(query),"pt-BR"],...(type==="SERIES"?[[query,"es-ES"],[query,"pt-PT"]]:[])];
        for (const [q,language] of variants) {
          if (!q) continue;
          const extra = await tmdb(path,{query:q,language,include_adult:"false"}).catch(()=>({results:[]}));
          for(const item of extra.results as (Parameters<typeof mapTitle>[0] & {media_type?:string})[]) {
            if(type==="ALL" && !["movie","tv"].includes(item.media_type||"")) continue;
            const mapped=mapTitle(item,type==="ALL"?(item.media_type==="movie"?"MOVIE":"SERIES"):type);
            const existing=results.find(x=>x.tmdbId===mapped.tmdbId&&x.type===mapped.type); if(!existing) results.push(mapped); else {const item=existing as typeof existing & {aliases?:string[]};item.aliases=Array.from(new Set([...(item.aliases||[]),mapped.name,mapped.originalName||""])).filter(Boolean);}
          }
        }
      }
      const enriched = [];
      for (const x of results.slice(0,5)) {
        let aliases:string[]=[...((x as typeof x & {aliases?:string[]}).aliases||[])];
        if(!exact) try {
          const a=await tmdb(`${x.type==="MOVIE"?"movie":"tv"}/${x.tmdbId}/alternative_titles`);
          aliases=Array.from(new Set([...aliases,...(a.titles||a.results||[]).map((t:{title:string})=>t.title).filter(Boolean)]));
        } catch { /* keep search result */ }
        enriched.push({...x,aliases});
      }
      return NextResponse.json({page:data.page,totalPages:data.total_pages,results:[...enriched,...results.slice(5)]});
    }
    return NextResponse.json({ page: data.page, totalPages: data.total_pages, results });
  } catch (error) {
    return NextResponse.json({ error: error instanceof TmdbError ? error.message : "Falha na comunicacao com TMDB." }, { status: error instanceof TmdbError ? error.status : 502 });
  }
}

export const GET=protect(handleGET);
