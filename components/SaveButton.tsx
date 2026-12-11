"use client";

import { useSeriesSavepoints } from "@/lib/savepoints";
import { Bookmark, Check } from "lucide-react";

interface SaveButtonProps {
  tmdb_id: number;
  title: string;
  poster: string;
  backdrop?: string;
  totalSeasons?: number;
  origin_country?: string[];
  className?: string;
}

export function SaveButton({
  tmdb_id,
  title,
  poster,
  backdrop,
  totalSeasons = 1,
  origin_country,
  className = "",
}: SaveButtonProps) {
  const { ready, get, upsert, remove } = useSeriesSavepoints();

  if (!ready) {
    return (
      <button
        disabled
        aria-label="Save show"
        className={`flex items-center justify-center rounded-full bg-black/40 p-2 text-white/40 ring-1 ring-white/15 ${className}`}
      >
        <Bookmark className="size-4" />
      </button>
    );
  }

  const saved = get(tmdb_id);
  const isSaved = Boolean(saved);

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isSaved) {
      remove(tmdb_id);
    } else {
      upsert(tmdb_id, title, poster, "plan_to_watch", 1, 1, {
        backdrop,
        totalSeasons,
        origin_country,
      });
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      title={isSaved ? "Remove from Saved" : "Save for later"}
      aria-label={isSaved ? "Remove from Saved" : "Save for later"}
      className={`flex items-center justify-center rounded-full transition active:scale-90 cursor-pointer ${
        isSaved
          ? "bg-[#d6b27e] text-[#19191b] shadow-lg ring-1 ring-[#d6b27e]"
          : "bg-black/45 text-white/85 hover:bg-black/75 hover:text-white backdrop-blur-md ring-1 ring-white/20"
      } ${className}`}
    >
      {isSaved ? <Check className="size-4" /> : <Bookmark className="size-4" />}
    </button>
  );
}
