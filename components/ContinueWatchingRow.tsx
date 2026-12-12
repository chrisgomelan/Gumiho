"use client";

import Link from "next/link";
import Image from "next/image";
import { Play } from "lucide-react";
import { useSeriesSavepoints } from "@/lib/savepoints";

export function ContinueWatchingRow() {
  const { ready, list } = useSeriesSavepoints();

  if (!ready) return null;

  const watching = list().filter((sp) => sp.status === "watching");
  if (watching.length === 0) return null;

  return (
    <section className="space-y-6">
      <div className="text-center">
        <p className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.24em] text-white/45">
          Pick up where you left off
        </p>
        <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-medium tracking-tight text-white">
          Continue watching
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-4">
        {watching.slice(0, 4).map((item) => {
          const itemId = item.id || item.tmdb_id || item.series_id;
          return (
            <Link
              key={itemId}
              href={`/series/${itemId}?season=${item.season}&episode=${item.episode}`}
              className="group relative flex overflow-hidden rounded-xl bg-[#222225] ring-1 ring-white/[0.08] transition hover:ring-[#d6b27e]/45 hover:bg-[#27272b]"
            >
              <div className="relative aspect-[16/10] w-28 shrink-0 bg-[#1e1e21] overflow-hidden">
                <Image
                  src={item.backdrop || item.poster}
                  alt={item.title}
                  fill
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 group-hover:opacity-100 transition">
                  <div className="flex size-8 items-center justify-center rounded-full bg-white text-[#19191b] shadow-lg">
                    <Play className="size-3.5 fill-[#19191b] ml-0.5" />
                  </div>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-center p-3">
                <span className="text-[10px] font-medium uppercase tracking-wider text-[#d6b27e]">
                  Season {item.season} • Ep {item.episode}
                </span>
                <h3 className="mt-0.5 line-clamp-1 font-serif text-sm font-medium text-white group-hover:text-[#d6b27e] transition">
                  {item.title}
                </h3>

                {item.timestamp ? (
                  <div className="mt-1 text-[11px] text-white/45">
                    Paused at {Math.floor(item.timestamp / 60)}:
                    {String(item.timestamp % 60).padStart(2, "0")}
                  </div>
                ) : (
                  <div className="mt-1 text-[11px] text-white/40">Watching</div>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
