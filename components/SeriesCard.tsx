import Link from "next/link";
import Image from "next/image";
import type { SeriesBase } from "@/types/series";
import { getImageUrl } from "@/lib/tmdb";
import { SaveButton } from "./SaveButton";

interface SeriesCardProps {
  series: SeriesBase;
  priority?: boolean;
}

export function SeriesCard({ series, priority = false }: SeriesCardProps) {
  const isKorean =
    series.original_language === "ko" ||
    series.origin_country?.includes("KR") ||
    false;

  const year = series.first_air_date
    ? new Date(series.first_air_date).getFullYear()
    : null;

  const subtitleParts = [
    isKorean ? "K-Drama" : series.genres?.[0] || "Show",
    year ? String(year) : null,
  ].filter(Boolean);

  return (
    <div className="group relative overflow-hidden rounded-xl bg-[#222225] ring-1 ring-white/[0.08] transition-all duration-300 hover:-translate-y-1 hover:ring-[#d6b27e]/45 hover:shadow-2xl hover:shadow-black/60">
      <Link
        href={`/series/${series.id}`}
        className="relative block aspect-[3/4] w-full overflow-hidden bg-[#1e1e21]"
      >
        <Image
          src={getImageUrl(series.poster_path, "w500")}
          alt={series.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          priority={priority}
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />

        {/* Soft bottom vignette matching reference cards */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent opacity-90" />

        {/* Centered Editorial Title & Tracked Subtitle at Bottom */}
        <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 text-center">
          <h3 className="line-clamp-1 font-serif text-sm sm:text-base font-medium text-white transition group-hover:text-[#d6b27e]">
            {series.name}
          </h3>
          <p className="mt-1 line-clamp-1 text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.18em] text-white/55">
            - {subtitleParts.join(" • ")} -
          </p>
        </div>
      </Link>

      {/* Quiet Hover Save Button */}
      <div className="absolute right-2.5 top-2.5 z-10 opacity-90 sm:opacity-0 transition-opacity duration-200 group-hover:opacity-100">
        <SaveButton
          tmdb_id={series.id}
          title={series.name}
          poster={getImageUrl(series.poster_path, "w500")}
          backdrop={getImageUrl(series.backdrop_path, "w1280")}
          totalSeasons={series.number_of_seasons || 1}
          origin_country={series.origin_country}
          className="size-8"
        />
      </div>
    </div>
  );
}
