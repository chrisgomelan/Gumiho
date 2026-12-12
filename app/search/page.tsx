import type { Metadata } from "next";
import { searchSeries } from "@/lib/series-api";
import { SeriesCard } from "@/components/SeriesCard";

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

export async function generateMetadata({
  searchParams,
}: SearchPageProps): Promise<Metadata> {
  const { q } = await searchParams;
  return {
    title: q ? `${q} | Gumiho` : "Search | Gumiho",
    description: q
      ? `Shows matching "${q}" on Gumiho.`
      : "Search for shows on Gumiho.",
  };
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q } = await searchParams;
  const query = (q ?? "").trim();

  if (!query) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-24 text-center">
        <p className="font-serif text-xl text-white/60">
          Type a show name in the search bar above.
        </p>
      </div>
    );
  }

  const results = await searchSeries(query);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-14 space-y-10">
      <header className="text-center space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#d6b27e]">
          Search
        </p>
        <h1 className="font-serif text-2xl sm:text-4xl font-medium text-white">
          Results for &ldquo;{query}&rdquo;
        </h1>
        <p className="text-xs text-white/45">
          {results.length} {results.length === 1 ? "show" : "shows"} found
        </p>
      </header>

      {results.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.08] bg-[#222225]/40 py-16 text-center">
          <p className="text-sm text-white/55">
            No shows found. Try another title.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-4">
          {results.map((series) => (
            <SeriesCard key={series.id} series={series} />
          ))}
        </div>
      )}
    </div>
  );
}
