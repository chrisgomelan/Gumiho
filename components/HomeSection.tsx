import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { SeriesBase } from "@/types/series";
import { SeriesCard } from "./SeriesCard";

interface HomeSectionProps {
  title: string;
  eyebrow?: string;
  viewAllHref?: string;
  items: SeriesBase[];
}

export function HomeSection({
  title,
  eyebrow,
  viewAllHref,
  items,
}: HomeSectionProps) {
  if (!items || items.length === 0) return null;

  return (
    <section className="space-y-7 sm:space-y-8">
      <div className="relative flex items-center justify-center">
        <div className="text-center px-10">
          {eyebrow && (
            <p className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.24em] text-white/45">
              {eyebrow}
            </p>
          )}
          <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-medium tracking-tight text-white">
            {title}
          </h2>
        </div>

        {viewAllHref && (
          <Link
            href={viewAllHref}
            aria-label={`See all ${title}`}
            className="absolute right-0 flex size-9 sm:size-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.03] text-white/75 transition hover:border-[#d6b27e]/60 hover:text-[#d6b27e]"
          >
            <ChevronRight className="size-4" />
          </Link>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-4">
        {items.slice(0, 4).map((series, idx) => (
          <SeriesCard key={series.id} series={series} priority={idx < 2} />
        ))}
      </div>
    </section>
  );
}
