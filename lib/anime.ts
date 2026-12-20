export type AnimeMetadata = {genre_ids?:number[]; genres?:{id:number}[]; origin_country?:string[]; original_language?:string};
// Streaming availability is not a genre. Use the original production metadata.
export function isAnimeMetadata(t:AnimeMetadata):boolean|undefined {
 const genres=t.genre_ids??t.genres?.map(g=>g.id);
 if(!genres)return undefined;
 if(!genres.includes(16))return false;
 if(t.origin_country?.includes('JP')||t.original_language==='ja')return true;
 if(!t.original_language||!t.origin_country?.length)return undefined;
 return false;
}
