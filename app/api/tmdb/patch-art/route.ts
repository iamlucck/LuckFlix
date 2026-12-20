import { protect } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';
import { tmdb } from '@/lib/tmdb';
async function handleGET(_request: NextRequest) {
 const ids = [37854, 46260, 209867];
 const results = await Promise.all(ids.map(async id => {
  try { const d = await tmdb(`tv/${id}`); return {id, poster: d.poster_path ?? null, backdrop: d.backdrop_path ?? null}; }
  catch { return {id, poster:null, backdrop:null}; }
 }));
 return NextResponse.json({results});
}
export const GET = protect(handleGET);
