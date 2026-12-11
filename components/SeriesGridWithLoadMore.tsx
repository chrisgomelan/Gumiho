"use client";

import { useMemo, useState } from "react";
import { SeriesCard } from "@/components/SeriesCard";
import type { SeriesBase } from "@/types/series";
import { ChevronDown, Loader2, Search, X } from "lucide-react";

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

interface SeriesGridWithLoadMoreProps {
  initialSeries: SeriesBase[];
  type: "kdrama" | "western";
}

export function SeriesGridWithLoadMore({
  initialSeries,
  type,
}: SeriesGridWithLoadMoreProps) {
  const [seriesList, setSeriesList] = useState<SeriesBase[]>(initialSeries);
  const [page, setPage] = useState(1);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const [selectedGenre, setSelectedGenre] = useState<string>("All");
  const [selectedYear, setSelectedYear] = useState<string>("All");
  const [minRating, setMinRating] = useState<number>(0);
  const [selectedSort, setSelectedSort] = useState<string>("trending");
  const [searchFilter, setSearchFilter] = useState<string>("");

  const handleResetFilters = () => {
    setSelectedGenre("All");
    setSelectedYear("All");
    setMinRating(0);
    setSelectedSort("trending");
    setSearchFilter("");
  };

  const hasActiveFilters =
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
      const res = await fetch(`/api/series?type=${type}&page=${nextPage}&limit=16`);
      if (res.ok) {
        const data = await res.json();
        const newItems: SeriesBase[] = data.items || [];
        if (newItems.length === 0) {
          setHasMore(false);
        } else {
          setSeriesList((prev) => {
            const seen = new Set(prev.map((s) => s.id));
            const unique = newItems.filter((s) => !seen.has(s.id));
            return [...prev, ...unique];
          });
          setPage(nextPage);
          if (!data.hasMore) {
            setHasMore(false);
          }
        }
      } else {
        setHasMore(false);
      }
    } catch (err) {
      console.warn("Load more error:", err);
    } finally {
      setIsLoadingMore(false);
    }
  };

  const filteredSeries = useMemo(() => {
    let result = [...seriesList];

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
  }, [seriesList, selectedGenre, selectedYear, minRating, searchFilter, selectedSort]);

  return (
    <div className="space-y-8">
      {/* Calm Filter Bar */}
      <section
        aria-label="Filter shows"
        className="rounded-2xl bg-[#222225]/70 p-4 sm:p-5 ring-1 ring-white/[0.08] space-y-3.5"
      >
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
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

          <div className="col-span-2 sm:col-span-1 relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-white/40" />
            <input
              type="text"
              placeholder="Find by name..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="h-9 w-full rounded-xl bg-white/[0.04] pl-8 pr-8 text-xs text-white placeholder-white/40 ring-1 ring-white/[0.08] focus:outline-none focus:ring-[#d6b27e]"
            />
            {searchFilter && (
              <button
                type="button"
                onClick={() => setSearchFilter("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/45 hover:text-white"
                aria-label="Clear search"
              >
                <X className="size-3" />
              </button>
            )}
          </div>
        </div>

        {hasActiveFilters && (
          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 text-xs text-white/55 hover:text-[#d6b27e] transition cursor-pointer"
            >
              <X className="size-3" />
              <span>Clear filters</span>
            </button>
          </div>
        )}
      </section>

      {/* Grid & States */}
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
