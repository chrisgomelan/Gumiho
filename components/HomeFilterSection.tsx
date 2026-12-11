"use client";

import { useMemo, useState } from "react";
import { SeriesCard } from "@/components/SeriesCard";
import type { SeriesBase } from "@/types/series";
import { ChevronDown, Loader2, Search, X } from "lucide-react";

const REGIONS = [
  { value: "all", label: "All shows" },
  { value: "kdrama", label: "K-Dramas" },
  { value: "western", label: "American" },
];

const GENRES = [
  "All",
  "Drama",
  "Romance",
  "Comedy",
  "Action",
  "Mystery",
  "Thriller",
  "Crime",
  "Fantasy",
  "Sci-Fi",
  "History",
  "Horror",
  "Family",
];

const YEARS = [
  { value: "All", label: "Any year" },
  { value: "2025", label: "2025" },
  { value: "2024", label: "2024" },
  { value: "2023", label: "2023" },
  { value: "2022", label: "2022" },
  { value: "2021", label: "2021" },
  { value: "2020", label: "2020" },
  { value: "2010s", label: "2010s" },
  { value: "2000s", label: "2000s" },
  { value: "classic", label: "Older" },
];

const RATINGS = [
  { value: 0, label: "Any rating" },
  { value: 8, label: "8+ Great" },
  { value: 7, label: "7+ Good" },
  { value: 6, label: "6+ Okay" },
];

const SORTS = [
  { value: "trending", label: "Popular" },
  { value: "rating", label: "Top rated" },
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "title", label: "A – Z" },
];

function isKoreanSeries(s: SeriesBase): boolean {
  return (
    s.original_language === "ko" ||
    (Array.isArray(s.origin_country) && s.origin_country.includes("KR"))
  );
}

function matchesSeriesYear(series: SeriesBase, yearFilter: string): boolean {
  if (!yearFilter || yearFilter === "All") return true;
  if (!series.first_air_date) return false;
  const y = parseInt(series.first_air_date.slice(0, 4), 10);
  if (isNaN(y)) return false;

  if (/^\d{4}$/.test(yearFilter)) {
    return y === parseInt(yearFilter, 10);
  }
  if (yearFilter === "2010s") return y >= 2010 && y <= 2019;
  if (yearFilter === "2000s") return y >= 2000 && y <= 2009;
  if (yearFilter === "classic") return y < 2000;
  return true;
}

interface HomeFilterSectionProps {
  initialKDramas: SeriesBase[];
  initialWestern: SeriesBase[];
  initialTopRated: SeriesBase[];
}

export function HomeFilterSection({
  initialKDramas,
  initialWestern,
  initialTopRated,
}: HomeFilterSectionProps) {
  const [seriesList, setSeriesList] = useState<SeriesBase[]>(() => {
    const seen = new Set<number>();
    const list: SeriesBase[] = [];
    for (const s of [...initialKDramas, ...initialWestern, ...initialTopRated]) {
      if (!seen.has(s.id)) {
        seen.add(s.id);
        list.push(s);
      }
    }
    return list;
  });

  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);

  const [selectedRegion, setSelectedRegion] = useState<string>("all");
  const [selectedGenre, setSelectedGenre] = useState<string>("All");
  const [selectedYear, setSelectedYear] = useState<string>("All");
  const [minRating, setMinRating] = useState<number>(0);
  const [selectedSort, setSelectedSort] = useState<string>("trending");
  const [searchFilter, setSearchFilter] = useState<string>("");

  const handleResetFilters = () => {
    setSelectedRegion("all");
    setSelectedGenre("All");
    setSelectedYear("All");
    setMinRating(0);
    setSelectedSort("trending");
    setSearchFilter("");
  };

  const hasActiveFilters =
    selectedRegion !== "all" ||
    selectedGenre !== "All" ||
    selectedYear !== "All" ||
    minRating > 0 ||
    selectedSort !== "trending" ||
    searchFilter.trim() !== "";

  const handleLoadMore = async () => {
    if (isLoadingMore || !hasMore) return;
    const nextPage = page + 1;
    setIsLoadingMore(true);

    try {
      if (selectedRegion === "kdrama" || selectedRegion === "western") {
        const res = await fetch(
          `/api/series?type=${selectedRegion}&page=${nextPage}&limit=16`
        );
        if (res.ok) {
          const data = await res.json();
          const newItems: SeriesBase[] = data.items || [];
          if (newItems.length === 0) setHasMore(false);
          else {
            setSeriesList((prev) => {
              const seen = new Set(prev.map((s) => s.id));
              const unique = newItems.filter((s) => !seen.has(s.id));
              return [...prev, ...unique];
            });
            setPage(nextPage);
            if (!data.hasMore) setHasMore(false);
          }
        }
      } else {
        const [resK, resW] = await Promise.all([
          fetch(`/api/series?type=kdrama&page=${nextPage}&limit=12`),
          fetch(`/api/series?type=western&page=${nextPage}&limit=12`),
        ]);
        const dataK = resK.ok ? await resK.json() : { items: [] };
        const dataW = resW.ok ? await resW.json() : { items: [] };
        const combined: SeriesBase[] = [...(dataK.items || []), ...(dataW.items || [])];
        if (combined.length === 0) setHasMore(false);
        else {
          setSeriesList((prev) => {
            const seen = new Set(prev.map((s) => s.id));
            const unique = combined.filter((s) => !seen.has(s.id));
            return [...prev, ...unique];
          });
          setPage(nextPage);
        }
      }
    } catch (err) {
      console.warn("Load more error:", err);
    } finally {
      setIsLoadingMore(false);
    }
  };

  const filteredSeries = useMemo(() => {
    let result = [...seriesList];

    if (selectedRegion === "kdrama") {
      result = result.filter(isKoreanSeries);
    } else if (selectedRegion === "western") {
      result = result.filter((s) => !isKoreanSeries(s));
    }

    if (selectedGenre !== "All") {
      const g = selectedGenre.toLowerCase();
      result = result.filter((s) =>
        s.genres.some((item) => item.toLowerCase() === g || item.toLowerCase().includes(g))
      );
    }

    if (selectedYear !== "All") {
      result = result.filter((s) => matchesSeriesYear(s, selectedYear));
    }

    if (minRating > 0) {
      result = result.filter((s) => s.vote_average >= minRating);
    }

    const q = searchFilter.trim().toLowerCase();
    if (q) {
      result = result.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          (s.original_name ?? "").toLowerCase().includes(q) ||
          s.genres.some((g) => g.toLowerCase().includes(q))
      );
    }

    if (selectedSort === "rating") {
      result.sort((a, b) => b.vote_average - a.vote_average);
    } else if (selectedSort === "newest") {
      result.sort((a, b) => (b.first_air_date || "").localeCompare(a.first_air_date || ""));
    } else if (selectedSort === "oldest") {
      result.sort((a, b) => (a.first_air_date || "").localeCompare(b.first_air_date || ""));
    } else if (selectedSort === "title") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [seriesList, selectedRegion, selectedGenre, selectedYear, minRating, searchFilter, selectedSort]);

  return (
    <div className="space-y-8">
      {/* Centered Editorial Section Heading */}
      <div className="text-center">
        <p className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.24em] text-white/45">
          Browse
        </p>
        <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-medium tracking-tight text-white">
          Explore more shows
        </h2>
      </div>

      {/* Calm Filter Bar */}
      <section
        aria-label="Browse shows"
        className="rounded-2xl bg-[#222225]/70 p-4 sm:p-5 ring-1 ring-white/[0.08] space-y-4"
      >
        {/* Top Row: Region Tabs + Search */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {REGIONS.map((r) => {
              const active = selectedRegion === r.value;
              return (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setSelectedRegion(r.value)}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium transition cursor-pointer ${
                    active
                      ? "bg-[#d6b27e] text-[#19191b]"
                      : "bg-white/[0.05] text-white/70 hover:bg-white/[0.1] hover:text-white"
                  }`}
                >
                  {r.label}
                </button>
              );
            })}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs text-white/55 hover:text-white transition cursor-pointer"
              >
                <X className="size-3" />
                <span>Clear</span>
              </button>
            )}
          </div>

          {/* Filter by name */}
          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-white/40" />
            <input
              type="text"
              placeholder="Find by name..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="h-9 w-full rounded-full bg-white/[0.05] pl-8 pr-8 text-xs text-white placeholder-white/40 ring-1 ring-white/10 focus:outline-none focus:ring-[#d6b27e]"
            />
            {searchFilter && (
              <button
                type="button"
                onClick={() => setSearchFilter("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/45 hover:text-white"
                aria-label="Clear search"
              >
                <X className="size-3" />
              </button>
            )}
          </div>
        </div>

        {/* Simple Dropdowns Row */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <div className="relative">
            <select
              aria-label="Genre"
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value)}
              className="h-9 w-full appearance-none rounded-xl bg-white/[0.04] pl-3.5 pr-8 text-xs text-white/85 ring-1 ring-white/[0.08] transition hover:bg-white/[0.08] focus:outline-none focus:ring-[#d6b27e] cursor-pointer"
            >
              {GENRES.map((g) => (
                <option key={g} value={g} className="bg-[#222225] text-white">
                  {g === "All" ? "Any genre" : g}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 size-3.5 text-white/40" />
          </div>

          <div className="relative">
            <select
              aria-label="Year"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="h-9 w-full appearance-none rounded-xl bg-white/[0.04] pl-3.5 pr-8 text-xs text-white/85 ring-1 ring-white/[0.08] transition hover:bg-white/[0.08] focus:outline-none focus:ring-[#d6b27e] cursor-pointer"
            >
              {YEARS.map((y) => (
                <option key={y.value} value={y.value} className="bg-[#222225] text-white">
                  {y.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 size-3.5 text-white/40" />
          </div>

          <div className="relative">
            <select
              aria-label="Rating"
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))}
              className="h-9 w-full appearance-none rounded-xl bg-white/[0.04] pl-3.5 pr-8 text-xs text-white/85 ring-1 ring-white/[0.08] transition hover:bg-white/[0.08] focus:outline-none focus:ring-[#d6b27e] cursor-pointer"
            >
              {RATINGS.map((r) => (
                <option key={r.value} value={r.value} className="bg-[#222225] text-white">
                  {r.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 size-3.5 text-white/40" />
          </div>

          <div className="relative">
            <select
              aria-label="Sort by"
              value={selectedSort}
              onChange={(e) => setSelectedSort(e.target.value)}
              className="h-9 w-full appearance-none rounded-xl bg-white/[0.04] pl-3.5 pr-8 text-xs text-white/85 ring-1 ring-white/[0.08] transition hover:bg-white/[0.08] focus:outline-none focus:ring-[#d6b27e] cursor-pointer"
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value} className="bg-[#222225] text-white">
                  {s.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 size-3.5 text-white/40" />
          </div>
        </div>
      </section>

      {/* Grid or Empty State */}
      {filteredSeries.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.08] bg-[#222225]/40 py-16 text-center px-4 space-y-3">
          <p className="font-serif text-lg text-white">No shows found</p>
          <p className="text-xs text-white/50 max-w-sm mx-auto">
            Try choosing another filter or clearing your search.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center rounded-full bg-[#d6b27e] px-5 py-2 text-xs font-medium text-[#19191b] transition hover:bg-[#c89f68] cursor-pointer"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-4">
            {filteredSeries.map((series, idx) => (
              <SeriesCard key={`${series.id}-${idx}`} series={series} priority={idx < 4} />
            ))}
          </div>

          {hasMore && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={isLoadingMore}
                className="flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.03] px-7 py-2.5 text-xs font-medium text-white/85 transition hover:border-[#d6b27e]/60 hover:text-[#d6b27e] disabled:opacity-50 cursor-pointer"
              >
                {isLoadingMore ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    <span>Loading...</span>
                  </>
                ) : (
                  <span>Show more</span>
                )}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
