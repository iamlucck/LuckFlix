"use client";
import Image, { type ImageProps, type ImageLoaderProps } from "next/image";
import "./luck-image.css";

// Use only existing TMDB CDN variants; never proxy arbitrary remote URLs.
const tmdbPattern = /^https:\/\/image\.tmdb\.org\/t\/p\/w(92|154|185|342|500|780|1280)\/([A-Za-z0-9_-]+\.(?:jpg|jpeg|png|webp))$/i;
const widths = [92,154,185,342,500,780,1280];
function tmdbLoader({src,width}: ImageLoaderProps): string {
  const match = tmdbPattern.exec(src);
  if (!match) return src;
  const maximum = Number(match[1]);
  const chosen = Math.min(maximum, widths.find(n => n >= width) ?? maximum);
  return `https://image.tmdb.org/t/p/w${chosen}/${match[2]}`;
}
type Props = Omit<ImageProps, "src" | "loader" | "unoptimized"> & {src: string | undefined | null; direct?: boolean};
export default function LuckImage({src, direct = false, alt, ...props}: Props) {
  if (!src) return null;
  // A fixed CDN variant cannot be resized by Next's loader. Serve it directly
  // when the requested intrinsic width (or fill fallback) resolves to itself.
  const requestedWidth = Number(props.width) || 400;
  const responsive = !direct && tmdbPattern.test(src) &&
    tmdbLoader({src, width: requestedWidth, quality: 75}) !== src;
  return <Image {...props} alt={alt} src={src} data-lf-image="" loader={responsive ? tmdbLoader : undefined} unoptimized={!responsive} />;
}
