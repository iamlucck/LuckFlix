import { protect } from "@/lib/auth";
import { NextResponse } from "next/server";
import { TmdbError } from "@/lib/tmdb";
import { discoverBrazil } from "@/lib/discovery";
async function handleGET() {
  try {
    const [movies, series] = await Promise.all([discoverBrazil("MOVIE",[1]),discoverBrazil("SERIES",[1])]);
    return NextResponse.json({movies:movies.results.filter(t=>t.posterPath).slice(0,18),series:series.results.filter(t=>t.posterPath).slice(0,18)});
  } catch(error) { return NextResponse.json({error:error instanceof TmdbError?error.message:"Não foi possível carregar os destaques."},{status:error instanceof TmdbError?error.status:502}); }
}

export const GET=protect(handleGET);
