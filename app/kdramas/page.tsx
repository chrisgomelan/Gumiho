import type { Metadata } from "next";
import { fetchKDramasPaginated } from "@/lib/series-api";
import { SeriesGridWithLoadMore } from "@/components/SeriesGridWithLoadMore";

export const metadata: Metadata = {
  title: "K-Dramas | Gumiho",
  description: "Watch popular Korean dramas — romance, mystery, comedy, and more.",
};

export default async function KDramasPage() {
  const { items: initialKDramas } = await fetchKDramasPaginated(1, 16);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-14 space-y-10">
      <header className="text-center space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#d6b27e]">
          - &nbsp; South Korea &nbsp; -
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-white">
          Korean Dramas
        </h1>
        <p className="text-xs sm:text-sm text-white/55 max-w-md mx-auto">
          Warm romances, mysteries, and stories to get lost in.
        </p>
      </header>

      <SeriesGridWithLoadMore initialSeries={initialKDramas} type="kdrama" />
    </div>
  );
}
