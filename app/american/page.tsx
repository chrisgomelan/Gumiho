import type { Metadata } from "next";
import { fetchWesternPaginated } from "@/lib/series-api";
import { SeriesGridWithLoadMore } from "@/components/SeriesGridWithLoadMore";

export const metadata: Metadata = {
  title: "American Shows | Gumiho",
  description: "Watch popular American dramas, comedies, and thrillers.",
};

export default async function AmericanSeriesPage() {
  const { items: initialWestern } = await fetchWesternPaginated(1, 16);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-14 space-y-10">
      <header className="text-center space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#d6b27e]">
          - &nbsp; American & Western &nbsp; -
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-white">
          American Shows
        </h1>
        <p className="text-xs sm:text-sm text-white/55 max-w-md mx-auto">
          Favorite dramas, comedies, and thrillers.
        </p>
      </header>

      <SeriesGridWithLoadMore initialSeries={initialWestern} type="western" />
    </div>
  );
}
