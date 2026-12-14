import { protect } from "@/lib/auth";
import { NextResponse } from "next/server";
import { tmdb, mapTitle, TmdbError } from "@/lib/tmdb";
async function handleGET() {
  try {
    const [movies, series] = await Promise.all([tmdb("movie/popular", {page:"1"}), tmdb("tv/popular", {page:"1"})]);
    const clean = (items: (Parameters<typeof mapTitle>[0] & {adult?:boolean})[], type: "MOVIE"|"SERIES") => items.filter(t=>!t.adult && t.poster_path).slice(0,18).map(t=>mapTitle(t,type));
    return NextResponse.json({movies:clean(movies.results,"MOVIE"),series:clean(series.results,"SERIES")});
  } catch(error) { return NextResponse.json({error:error instanceof TmdbError?error.message:"Não foi possível carregar os destaques."},{status:error instanceof TmdbError?error.status:502}); }
}

export const GET=protect(handleGET);
