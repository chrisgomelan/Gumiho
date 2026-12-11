"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Bookmark, Download, Play, Trash2, Upload } from "lucide-react";
import { useSeriesSavepoints } from "@/lib/savepoints";
import type { WatchStatus } from "@/types/series";

export default function LibraryPage() {
  const { ready, list, remove, exportJSON, importJSON } = useSeriesSavepoints();
  const [activeTab, setActiveTab] = useState<"all" | WatchStatus>("all");
  const [importStatus, setImportStatus] = useState<string | null>(null);

  if (!ready) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 text-center text-sm text-white/50">
        Loading your saved shows...
      </div>
    );
  }

  const items = list();
  const filtered = items.filter(
    (item) => activeTab === "all" || item.status === activeTab
  );

  const handleExport = () => {
    const json = exportJSON();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gumiho_saved_${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const res = importJSON(content);
      if (res.ok) {
        setImportStatus("Saved shows restored.");
      } else {
        setImportStatus(res.error || "Could not open that file.");
      }
      setTimeout(() => setImportStatus(null), 4000);
    };
    reader.readAsText(file);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-8 sm:py-14">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-white/[0.08] pb-6">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#d6b27e]">
            Watchlist
          </p>
          <h1 className="mt-1 font-serif text-3xl font-medium text-white">
            Saved shows
          </h1>
          <p className="mt-1 text-xs text-white/50">
            Everything you save stays right here in your browser.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            disabled={items.length === 0}
            className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.03] px-3.5 py-1.5 text-xs text-white/80 transition hover:border-[#d6b27e]/60 hover:text-white disabled:opacity-40 cursor-pointer"
          >
            <Download className="size-3.5" />
            <span>Save backup</span>
          </button>

          <label className="flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.03] px-3.5 py-1.5 text-xs text-white/80 transition hover:border-[#d6b27e]/60 hover:text-white">
            <Upload className="size-3.5" />
            <span>Restore</span>
            <input
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
          </label>
        </div>
      </header>

      {importStatus && (
        <div className="rounded-xl bg-[#d6b27e]/15 px-4 py-2.5 text-xs font-medium text-[#d6b27e] ring-1 ring-[#d6b27e]/30">
          {importStatus}
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {(
          [
            { id: "all", label: `All (${items.length})` },
            {
              id: "watching",
              label: `Watching (${items.filter((i) => i.status === "watching").length})`,
            },
            {
              id: "plan_to_watch",
              label: `Want to watch (${items.filter((i) => i.status === "plan_to_watch").length})`,
            },
            {
              id: "completed",
              label: `Finished (${items.filter((i) => i.status === "completed").length})`,
            },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium whitespace-nowrap transition cursor-pointer ${
              activeTab === tab.id
                ? "bg-[#d6b27e] text-[#19191b]"
                : "bg-white/[0.04] text-white/65 hover:bg-white/[0.08] hover:text-white ring-1 ring-white/[0.08]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-4">
          {filtered.map((item) => {
            const itemId = item.id || item.tmdb_id || item.series_id || 0;
            return (
              <div
                key={itemId}
                className="group relative overflow-hidden rounded-xl bg-[#222225] ring-1 ring-white/[0.08] transition-all hover:-translate-y-1 hover:ring-[#d6b27e]/45"
              >
                <Link
                  href={`/series/${itemId}?season=${item.season}&episode=${item.episode}`}
                  className="relative block aspect-[3/4] w-full overflow-hidden bg-[#1e1e21]"
                >
                  <Image
                    src={item.poster}
                    alt={item.title}
                    fill
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

                  <div className="absolute inset-x-0 bottom-0 p-4 text-center">
                    <div className="mb-1.5 inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-0.5 text-[10px] font-medium text-[#d6b27e] ring-1 ring-white/15 backdrop-blur-md">
                      <Play className="size-2.5 fill-[#d6b27e]" />
                      <span>
                        S{item.season} • Ep {item.episode}
                      </span>
                    </div>
                    <h3 className="line-clamp-1 font-serif text-sm sm:text-base font-medium text-white group-hover:text-[#d6b27e]">
                      {item.title}
                    </h3>
                    {item.timestamp ? (
                      <p className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-white/50">
                        Paused at {Math.floor(item.timestamp / 60)}:
                        {String(item.timestamp % 60).padStart(2, "0")}
                      </p>
                    ) : null}
                  </div>
                </Link>

                <button
                  type="button"
                  onClick={() => remove(itemId)}
                  title="Remove"
                  aria-label={`Remove ${item.title}`}
                  className="absolute right-2.5 top-2.5 z-10 flex size-8 items-center justify-center rounded-full bg-black/50 text-white/70 backdrop-blur-md ring-1 ring-white/15 transition hover:bg-black/80 hover:text-white cursor-pointer"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.08] bg-[#222225]/40 py-20 px-4 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-white/[0.05] text-white/40 ring-1 ring-white/10 mb-3">
            <Bookmark className="size-5" />
          </div>
          <h2 className="font-serif text-lg font-medium text-white">
            Nothing saved yet
          </h2>
          <p className="mt-1 text-xs text-white/50 max-w-xs">
            Tap the bookmark icon on any show to keep track of it here.
          </p>
          <Link
            href="/"
            className="mt-5 rounded-full bg-[#d6b27e] px-5 py-2 text-xs font-medium text-[#19191b] transition hover:bg-[#c89f68]"
          >
            Browse shows
          </Link>
        </div>
      )}
    </div>
  );
}
