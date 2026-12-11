"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Bookmark, Check, Play } from "lucide-react";
import type { SeriesBase } from "@/types/series";
import { getImageUrl } from "@/lib/series-api";
import { useSeriesSavepoints } from "@/lib/savepoints";

interface HeroBannerProps {
  items: SeriesBase[];
}

export function HeroBanner({ items }: HeroBannerProps) {
  const featuredList = items.slice(0, 4);
  const [activeIndex, setActiveIndex] = useState(0);
  const { ready, get, upsert, remove } = useSeriesSavepoints();

  const active = featuredList[activeIndex];
  if (!active) return null;

  const isKorean =
    active.original_language === "ko" || active.origin_country?.includes("KR");
  const year = active.first_air_date
    ? new Date(active.first_air_date).getFullYear()
    : "—";
  const mainGenre = active.genres?.[0] || (isKorean ? "Drama" : "Series");
  const rating =
    active.vote_average > 0 ? active.vote_average.toFixed(1) : "8.0";

  const isSaved = ready ? Boolean(get(active.id)) : false;

  const handleToggleSave = () => {
    if (!ready) return;
    if (isSaved) {
      remove(active.id);
    } else {
      upsert(
        active.id,
        active.name,
        getImageUrl(active.poster_path),
        "plan_to_watch",
        1,
        1,
        {
          backdrop: getImageUrl(active.backdrop_path),
          totalSeasons: active.number_of_seasons || 1,
          origin_country: active.origin_country,
        }
      );
    }
  };

  return (
    <section className="relative w-full overflow-hidden bg-[#19191b]">
      {/* Full-bleed atmospheric backdrop */}
      <div className="relative min-h-[560px] sm:min-h-[640px] w-full flex flex-col justify-between pt-24 pb-0">
        {/* Soft blurred ambient fill so portrait posters look cinematic at full width */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <Image
            key={`bg-blur-${active.id}`}
            src={getImageUrl(active.backdrop_path || active.poster_path)}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center scale-110 blur-2xl opacity-45 transition-opacity duration-700"
          />
          <Image
            key={`bg-focal-${active.id}`}
            src={getImageUrl(active.backdrop_path || active.poster_path)}
            alt={active.name}
            fill
            priority
            sizes="100vw"
            className="object-cover object-[50%_22%] opacity-55 mix-blend-lighten transition-opacity duration-700"
          />

          {/* Warm dark atmospheric overlays fading seamlessly into #19191b */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-[#19191b]" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#19191b] via-[#19191b]/35 to-transparent" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_25%,rgba(25,25,27,0.75)_100%)]" />
        </div>

        {/* Centered Editorial Title Stack */}
        <div className="relative z-10 mx-auto my-auto flex w-full max-w-4xl flex-col items-center px-4 py-10 text-center sm:px-6">
          {/* Circular White Play Button */}
          <Link
            href={`/series/${active.id}`}
            aria-label={`Watch ${active.name}`}
            className="group mb-5 flex size-13 sm:size-14 items-center justify-center rounded-full bg-white text-[#19191b] shadow-2xl shadow-black/50 transition duration-300 hover:scale-105 hover:bg-[#f5f4f0] active:scale-95"
          >
            <Play className="size-5 fill-[#19191b] ml-0.5 transition-transform group-hover:scale-105" />
          </Link>

          {/* Tracked Eyebrow */}
          <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-white/75">
            - &nbsp; {isKorean ? "Korean Drama" : "Featured Show"} &nbsp; -
          </p>

          {/* Editorial Serif Title */}
          <h1 className="mt-2.5 font-serif text-3xl font-medium tracking-tight text-white sm:text-5xl md:text-6xl drop-shadow-sm max-w-3xl leading-[1.12]">
            {active.name}
          </h1>

          {/* Compact Frosted Info Strip (4 divided cells matching reference) */}
          <div className="mt-6 inline-flex flex-wrap sm:flex-nowrap items-stretch justify-center divide-x divide-white/15 overflow-hidden rounded-sm bg-black/45 backdrop-blur-md ring-1 ring-white/10">
            <div className="px-4 py-2.5 sm:px-6 sm:py-3 text-center">
              <div className="text-sm sm:text-base font-semibold tracking-wide text-white">
                {rating}
              </div>
              <div className="mt-0.5 text-[9px] font-medium uppercase tracking-[0.2em] text-white/45">
                Rating
              </div>
            </div>

            <div className="px-4 py-2.5 sm:px-6 sm:py-3 text-center">
              <div className="text-sm sm:text-base font-semibold tracking-wide text-white uppercase">
                {mainGenre}
              </div>
              <div className="mt-0.5 text-[9px] font-medium uppercase tracking-[0.2em] text-white/45">
                Style
              </div>
            </div>

            <div className="px-4 py-2.5 sm:px-6 sm:py-3 text-center">
              <div className="text-sm sm:text-base font-semibold tracking-wide text-white">
                {year}
              </div>
              <div className="mt-0.5 text-[9px] font-medium uppercase tracking-[0.2em] text-white/45">
                Year
              </div>
            </div>

            <button
              type="button"
              onClick={handleToggleSave}
              className="px-4 py-2.5 sm:px-6 sm:py-3 text-center transition hover:bg-white/[0.06] cursor-pointer"
            >
              <div className="flex items-center justify-center gap-1 text-sm sm:text-base font-semibold tracking-wide text-[#d6b27e]">
                {isSaved ? (
                  <>
                    <Check className="size-3.5" />
                    <span>Saved</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="size-3.5" />
                    <span>Save</span>
                  </>
                )}
              </div>
              <div className="mt-0.5 text-[9px] font-medium uppercase tracking-[0.2em] text-white/45">
                Watchlist
              </div>
            </button>
          </div>
        </div>

        {/* Bottom 4-Show Numbered Selector Strip (01 - 04) */}
        <div className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-8 pt-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-6 border-b border-white/10">
            {featuredList.map((item, idx) => {
              const isSelected = idx === activeIndex;
              const itemKorean =
                item.original_language === "ko" ||
                item.origin_country?.includes("KR");
              const itemYear = item.first_air_date
                ? new Date(item.first_air_date).getFullYear()
                : "";

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className="group relative flex items-center gap-3 pb-4 pt-2 text-left transition cursor-pointer"
                >
                  <span
                    className={`flex size-7 shrink-0 items-center justify-center rounded-full border text-[10px] font-medium transition ${
                      isSelected
                        ? "border-[#d6b27e]/70 text-[#d6b27e]"
                        : "border-white/20 text-white/50 group-hover:border-white/45 group-hover:text-white/80"
                    }`}
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </span>

                  <div className="min-w-0">
                    <div
                      className={`truncate text-xs font-medium transition ${
                        isSelected
                          ? "text-white"
                          : "text-white/55 group-hover:text-white/85"
                      }`}
                    >
                      {item.name}
                    </div>
                    <div className="truncate text-[11px] text-white/35">
                      {itemKorean ? "Korean drama" : "American show"}
                      {itemYear ? ` • ${itemYear}` : ""}
                    </div>
                  </div>

                  {/* Active warm gold bottom line */}
                  <span
                    className={`absolute bottom-0 left-0 right-0 h-[2px] transition-all duration-300 ${
                      isSelected
                        ? "bg-[#d6b27e] opacity-100"
                        : "bg-transparent opacity-0"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
