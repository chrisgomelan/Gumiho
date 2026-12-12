import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Star, Tv } from "lucide-react";
import { fetchSeriesDetails, getImageUrl } from "@/lib/series-api";
import { WatchPlayer } from "@/components/WatchPlayer";
import { SaveButton } from "@/components/SaveButton";
import { SeriesCard } from "@/components/SeriesCard";

interface SeriesPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ season?: string; episode?: string }>;
}

export default async function SeriesDetailPage({
  params,
  searchParams,
}: SeriesPageProps) {
  const { id } = await params;
  const { season, episode } = await searchParams;

  const seriesId = parseInt(id, 10);
  if (isNaN(seriesId)) {
    notFound();
  }

  const series = await fetchSeriesDetails(seriesId);
  if (!series) {
    notFound();
  }

  const initialSeason = season ? parseInt(season, 10) : 1;
  const initialEpisode = episode ? parseInt(episode, 10) : 1;

  const isKorean =
    series.original_language === "ko" || series.origin_country?.includes("KR");

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-6 sm:px-8 sm:py-10">
      {/* Back link */}
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-white/60 transition hover:text-white"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back</span>
        </Link>
      </div>

      {/* Video Player Section */}
      <section className="rounded-2xl bg-[#222225]/70 p-2.5 sm:p-5 ring-1 ring-white/[0.08]">
        <WatchPlayer
          series_id={series.id}
          imdb_id={series.imdb_id}
          title={series.name}
          poster={getImageUrl(series.poster_path)}
          backdrop={getImageUrl(series.backdrop_path)}
          totalSeasons={series.number_of_seasons}
          initialSeason={initialSeason}
          initialEpisode={initialEpisode}
          seasons={series.seasons.map((s) => ({
            season_number: s.season_number,
            name: s.name,
            episode_count: s.episode_count || 12,
          }))}
        />
      </section>

      {/* Show Details */}
      <section className="grid grid-cols-1 gap-8 md:grid-cols-4">
        {/* Poster */}
        <div className="relative aspect-[3/4] w-full max-w-[180px] sm:max-w-[220px] md:max-w-none overflow-hidden rounded-xl bg-[#222225] ring-1 ring-white/[0.08] shadow-2xl mx-auto md:mx-0">
          <Image
            src={getImageUrl(series.poster_path)}
            alt={series.name}
            fill
            sizes="(max-width: 768px) 180px, 260px"
            className="object-cover"
          />
        </div>

        {/* Info */}
        <div className="space-y-4 md:col-span-3">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#d6b27e]">
                {isKorean ? "Korean Drama" : "American Show"}
                {series.status ? ` • ${series.status}` : ""}
              </p>

              <h1 className="mt-1 font-serif text-2xl sm:text-3xl md:text-4xl font-medium text-white">
                {series.name}
              </h1>

              {series.network && (
                <p className="text-xs text-white/50 mt-1">{series.network}</p>
              )}
            </div>

            <SaveButton
              tmdb_id={series.id}
              title={series.name}
              poster={getImageUrl(series.poster_path)}
              backdrop={getImageUrl(series.backdrop_path)}
              totalSeasons={series.number_of_seasons}
              origin_country={series.origin_country}
              className="size-10"
            />
          </div>

          {/* Quick Stats */}
          <div className="flex flex-wrap items-center gap-4 text-xs text-white/65">
            {series.vote_average > 0 && (
              <div className="flex items-center gap-1 font-medium text-[#d6b27e]">
                <Star className="size-3.5 fill-[#d6b27e] text-[#d6b27e]" />
                <span>{series.vote_average.toFixed(1)}</span>
              </div>
            )}
            <div className="flex items-center gap-1.5">
              <Tv className="size-3.5 text-white/45" />
              <span>
                {series.number_of_seasons}{" "}
                {series.number_of_seasons === 1 ? "Season" : "Seasons"}
              </span>
            </div>
            {series.first_air_date && (
              <div className="flex items-center gap-1.5">
                <Calendar className="size-3.5 text-white/45" />
                <span>{new Date(series.first_air_date).getFullYear()}</span>
              </div>
            )}
          </div>

          {/* Genres */}
          {series.genres && series.genres.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {series.genres.map((g) => (
                <span
                  key={typeof g === "string" ? g : (g as { name: string }).name}
                  className="rounded-full bg-white/[0.05] px-3 py-1 text-xs text-white/75 ring-1 ring-white/[0.08]"
                >
                  {typeof g === "string" ? g : (g as { name: string }).name}
                </span>
              ))}
            </div>
          )}

          {/* Story */}
          <p className="text-sm leading-relaxed text-white/75 max-w-3xl">
            {series.overview || "No story summary available yet."}
          </p>

          {/* Cast */}
          {series.cast && series.cast.length > 0 && (
            <div className="pt-2">
              <h3 className="text-[11px] font-medium uppercase tracking-[0.2em] text-white/45 mb-2.5">
                Cast
              </h3>
              <div className="flex flex-wrap gap-2">
                {series.cast.map((actor) => (
                  <div
                    key={actor.id}
                    className="rounded-xl bg-white/[0.04] px-3 py-1.5 ring-1 ring-white/[0.08] text-xs"
                  >
                    <span className="font-medium text-white">{actor.name}</span>
                    {actor.character && (
                      <span className="text-white/40 ml-1.5 hidden sm:inline">
                        as {actor.character}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Similar Shows */}
      {series.similar && series.similar.length > 0 && (
        <section className="space-y-6 pt-8 border-t border-white/[0.08]">
          <div className="text-center">
            <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-white/45">
              More like this
            </p>
            <h2 className="mt-1 font-serif text-2xl font-medium text-white">
              You might also like
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-4">
            {series.similar.slice(0, 4).map((item) => (
              <SeriesCard key={item.id} series={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
