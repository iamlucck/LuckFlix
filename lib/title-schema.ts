import { z } from "zod";
export const titleSchema = z.object({
  name: z.string().trim().min(1).max(255),
  originalName: z.string().optional(),
  type: z.enum(["MOVIE", "SERIES"]),
  releaseYear: z.number().int().min(1800).optional(),
  synopsis: z.string().optional(),
  posterPath: z.string().optional(),
  backdropPath: z.string().optional(),
  tmdbId: z.number().int().positive().optional(),
  runtime: z.number().int().positive().optional(),
  favorite: z.boolean().default(false),
  status: z.enum(["PLAN_TO_WATCH", "WATCHING", "WATCHED", "ON_HOLD", "DROPPED"]).default("PLAN_TO_WATCH"),
});
