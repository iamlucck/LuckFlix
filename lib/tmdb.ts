import { isAnimeMetadata, type AnimeMetadata } from "./anime";
export type MediaType = "MOVIE" | "SERIES";
export class TmdbError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
export async function tmdb(path: string, params: Record<string, string> = {}) {
  const token = process.env.TMDB_READ_ACCESS_TOKEN?.trim();
  if (!token) throw new TmdbError(503, "Configure TMDB_READ_ACCESS_TOKEN no arquivo .env.");
  const url = new URL(`https://api.themoviedb.org/3/${path}`);
  url.search = new URLSearchParams({ language: "pt-BR", ...params }).toString();
  // Only public TMDB metadata is cached; never account data or import/search responses.
  const ttl = /^search\/(tv|multi)$/.test(path) ? 3600 : /^discover\/(movie|tv)$/.test(path) ? 21600 : /^(movie|tv)\/popular$/.test(path) ? 21600
    : /^(movie|tv)\/\d+\/watch\/providers$/.test(path) ? 21600
    : /^watch\/providers\/(movie|tv)$/.test(path) ? 86400
    : /^(movie|tv)\/\d+$/.test(path) || /^tv\/\d+\/season\/\d+$/.test(path) ? 21600 : 0;
  const response = await fetch(url, { headers: { Authorization: `Bearer ${token}`, Accept: "application/json" }, ...(ttl ? { next: { revalidate: ttl } } : { cache: "no-store" as const }), signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new TmdbError(response.status === 404 ? 404 : response.status === 429 ? 429 : 502, `TMDB retornou HTTP ${response.status}. Verifique a configuracao ou tente novamente.`);
  return response.json();
}
type TmdbTitle = AnimeMetadata & { id: number; title?: string; name?: string; original_title?: string; original_name?: string; release_date?: string; first_air_date?: string; overview?: string; poster_path?: string; backdrop_path?: string; runtime?: number; episode_run_time?: number[] };
export function mapTitle(item: TmdbTitle, type: MediaType) {
  const date = type === "MOVIE" ? item.release_date : item.first_air_date;
  const year = date ? Number(date.slice(0, 4)) : null;
  const runtime = type === "MOVIE" ? item.runtime : item.episode_run_time?.[0];
  return { tmdbId: item.id, type, isAnime: type === "SERIES" ? isAnimeMetadata(item) : false, name: item.title || item.name || item.original_title || item.original_name || "Sem titulo", originalName: item.original_title || item.original_name || null, releaseYear: year && Number.isInteger(year) ? year : null, synopsis: item.overview || null, posterPath: item.poster_path || null, backdropPath: item.backdrop_path || null, runtime: runtime && runtime > 0 ? runtime : null };
}

// O Prisma Title nao possui isAnime; esse metadado e reservado a descoberta/busca.
export function mapTitleForStorage(item: TmdbTitle, type: MediaType) {
  const mapped = mapTitle(item, type);
  return {
    tmdbId: mapped.tmdbId, type: mapped.type, name: mapped.name,
    originalName: mapped.originalName, releaseYear: mapped.releaseYear,
    synopsis: mapped.synopsis, posterPath: mapped.posterPath,
    backdropPath: mapped.backdropPath, runtime: mapped.runtime,
  };
}
