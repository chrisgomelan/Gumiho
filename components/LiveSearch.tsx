"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Search, Star, X } from "lucide-react";
import type { SeriesBase } from "@/types/series";
import { getImageUrl } from "@/lib/series-api";

interface LiveSearchProps {
  variant?: "desktop" | "mobile";
  autoFocus?: boolean;
  onSelect?: () => void;
}

export default function LiveSearch({
  variant = "desktop",
  autoFocus = false,
  onSelect,
}: LiveSearchProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SeriesBase[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const cacheRef = useRef<Map<string, SeriesBase[]>>(new Map());
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();

    if (trimmed.length < 2) {
      setResults([]);
      setIsLoading(false);
      setIsOpen(false);
      setHasSearched(false);
      return;
    }

    const cached = cacheRef.current.get(trimmed.toLowerCase());
    if (cached) {
      setResults(cached);
      setIsOpen(true);
      setHasSearched(true);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setIsOpen(true);

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Search failed");
        const data = await res.json();
        const items: SeriesBase[] = data.results ?? [];

        cacheRef.current.set(trimmed.toLowerCase(), items);
        setResults(items);
        setHasSearched(true);
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
        setResults([]);
        setHasSearched(true);
      } finally {
        setIsLoading(false);
      }
    }, 280);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setIsOpen(false);
    onSelect?.();
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const handleSelectSeries = (seriesId: number) => {
    setIsOpen(false);
    onSelect?.();
    router.push(`/series/${seriesId}`);
  };

  const handleClear = () => {
    setQuery("");
    setResults([]);
    setIsOpen(false);
    inputRef.current?.focus();
  };

  const isMobile = variant === "mobile";

  return (
    <div
      ref={containerRef}
      className={`relative ${isMobile ? "w-full" : "w-44 lg:w-52"}`}
    >
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <label htmlFor={`live-search-${variant}`} className="sr-only">
          Search shows
        </label>
        <div className="relative w-full">
          <input
            ref={inputRef}
            id={`live-search-${variant}`}
            type="text"
            inputMode="search"
            autoFocus={autoFocus}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => {
              if (query.trim().length >= 2) {
                setIsOpen(true);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setIsOpen(false);
              }
            }}
            placeholder="Search a show..."
            autoComplete="off"
            className={`w-full rounded-full bg-white/[0.08] text-xs text-white placeholder-white/45 ring-1 ring-white/15 focus:bg-white/[0.12] focus:outline-none focus:ring-1 focus:ring-[#d6b27e] transition-all ${
              isMobile
                ? "h-10 pl-4 pr-10 text-sm"
                : "h-8 pl-3.5 pr-8"
            }`}
          />

          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
            {isLoading ? (
              <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#d6b27e] border-t-transparent" />
            ) : query.length > 0 ? (
              <button
                type="button"
                onClick={handleClear}
                className="text-white/45 hover:text-white transition"
                aria-label="Clear search"
              >
                <X className="size-3.5" />
              </button>
            ) : (
              <Search className="size-3.5 text-white/40 pointer-events-none" />
            )}
          </div>
        </div>
      </form>

      {/* Search Results Dropdown */}
      {isOpen && query.trim().length >= 2 && (
        <div
          role="listbox"
          className={`absolute right-0 z-50 mt-2 overflow-hidden rounded-2xl bg-[#222225]/98 backdrop-blur-xl ring-1 ring-white/12 shadow-2xl shadow-black/80 ${
            isMobile ? "left-0 w-full" : "w-80"
          }`}
        >
          {results.length > 0 ? (
            <div className="max-h-80 overflow-y-auto divide-y divide-white/[0.06] py-1">
              <div className="px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-widest text-white/40">
                Matches
              </div>
              {results.map((series) => {
                const isKorean =
                  series.original_language === "ko" ||
                  series.origin_country?.includes("KR");

                return (
                  <button
                    key={series.id}
                    type="button"
                    onClick={() => handleSelectSeries(series.id)}
                    className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition hover:bg-white/[0.07]"
                  >
                    <div className="relative h-12 w-9 flex-shrink-0 overflow-hidden rounded-md bg-[#2a2a2e] ring-1 ring-white/10">
                      {series.poster_path ? (
                        <Image
                          src={getImageUrl(series.poster_path)}
                          alt={series.name}
                          fill
                          sizes="36px"
                          className="object-cover"
                        />
                      ) : null}
                    </div>

                    <div className="flex-1 min-w-0">
                      <h4 className="truncate text-xs font-medium text-white">
                        {series.name}
                      </h4>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-white/50">
                        <span className="text-[#d6b27e]">
                          {isKorean ? "K-Drama" : "Show"}
                        </span>
                        {series.first_air_date && (
                          <span>• {new Date(series.first_air_date).getFullYear()}</span>
                        )}
                      </div>
                    </div>

                    {series.vote_average > 0 && (
                      <div className="flex items-center gap-1 text-[11px] text-[#d6b27e] shrink-0">
                        <Star className="size-2.5 fill-[#d6b27e] text-[#d6b27e]" />
                        <span>{series.vote_average.toFixed(1)}</span>
                      </div>
                    )}
                  </button>
                );
              })}

              <Link
                href={`/search?q=${encodeURIComponent(query.trim())}`}
                onClick={() => {
                  setIsOpen(false);
                  onSelect?.();
                }}
                className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-[#d6b27e] hover:bg-white/[0.05] transition"
              >
                <span>See all results</span>
                <ChevronRight className="size-3.5" />
              </Link>
            </div>
          ) : hasSearched && !isLoading ? (
            <div className="px-4 py-6 text-center">
              <p className="text-xs text-white/60">
                Nothing found for &ldquo;{query}&rdquo;
              </p>
              <button
                type="button"
                onClick={handleSubmit}
                className="mt-2 text-xs font-medium text-[#d6b27e] hover:underline"
              >
                Press Enter to search
              </button>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
