import {NextResponse} from 'next/server';
import {protect} from '@/lib/auth';
import {prisma} from '@/lib/prisma';
async function recent(){try{const rows=await prisma.$queryRaw`SELECT t."tmdbId",t.type,t.name,t."posterPath",t."releaseYear" FROM "Title" t JOIN (SELECT "titleId",max("watchedAt") AS last FROM (SELECT "titleId","watchedAt" FROM "WatchHistory" WHERE "watchedAt" IS NOT NULL UNION ALL SELECT s."titleId",w."watchedAt" FROM "EpisodeWatch" w JOIN "Episode" e ON e.id=w."episodeId" JOIN "Season" s ON s.id=e."seasonId" WHERE w."watchedAt" IS NOT NULL) v GROUP BY "titleId") h ON h."titleId"=t.id WHERE t."tmdbId">0 ORDER BY h.last DESC,t.id DESC LIMIT 8`;return NextResponse.json({rows},{headers:{'Cache-Control':'private, no-store'}});}catch{return NextResponse.json({error:'Não foi possível carregar os títulos recentes.'},{status:500});}}
export const GET=protect(recent);
