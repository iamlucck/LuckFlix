import { tmdb, mapTitle, type MediaType } from "./tmdb";
const aliases = new Set(["crunchyroll","apple tv","apple tv+","apple tv plus","netflix","netflix standard with ads","netflix basic with ads","amazon prime video","prime video","amazon prime video with ads","prime video with ads","globoplay","globo play","disney plus","disney+","disney plus with ads","disney+ with ads","max","hbo max","max with ads","hbo max with ads"]);
export async function discoverBrazil(type: MediaType, pages: number[], filters: Record<string,string> = {}) {
 const kind = type === "MOVIE" ? "movie" : "tv";
 const providers = await tmdb(`watch/providers/${kind}`, {watch_region:"BR"});
 const ids = (providers.results as {provider_id:number;provider_name:string}[]).filter(p=>aliases.has(p.provider_name.trim().toLowerCase())).map(p=>p.provider_id);
 if (!ids.length) throw new Error("Plataformas brasileiras indisponíveis.");
 const data = await Promise.all(pages.map(page=>tmdb(`discover/${kind}`, {page:String(page),include_adult:"false",sort_by:"popularity.desc",watch_region:"BR",with_watch_providers:ids.join("|"),with_watch_monetization_types:"flatrate|free|ads",...filters})));
 const unique = new Map<number,ReturnType<typeof mapTitle>>();
 for(const d of data) for(const t of d.results as (Parameters<typeof mapTitle>[0]&{adult?:boolean})[]) if(!t.adult) unique.set(t.id,mapTitle(t,type));
 return {results:[...unique.values()],totalPages:Math.max(1,Math.min(500,Number(data[0].total_pages)||1))};
}
