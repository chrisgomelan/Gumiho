"use client";

import { useEffect, useMemo, useState } from "react";
import { useSeriesSavepoints } from "@/lib/savepoints";
import {
  Bookmark,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Info,
  Play,
  Tv,
} from "lucide-react";

export interface VideoServer {
  id: string;
  name: string;
  badge: string;
  getUrl: (id: number, imdbId: string | null | undefined, season: number, episode: number) => string;
}

export const VIDEO_SERVERS: VideoServer[] = [
  {
    id: "vidsrc-pm",
    name: "Player 1",
    badge: "HD",
    getUrl: (id, imdbId, s, ep) => {
      const mediaId = imdbId || id;
      return `https://vidsrc.pm/embed/tv/${mediaId}/${s}/${ep}`;
    },
  },
  {
    id: "multiembed",
    name: "Player 2",
    badge: "Backup",
    getUrl: (id, imdbId, s, ep) => {
      const mediaId = imdbId || id;
      return `https://multiembed.mov/?video_id=${mediaId}&s=${s}&e=${ep}`;
    },
  },
  {
    id: "vidsrc-sh",
    name: "Player 3",
    badge: "Subtitles",
    getUrl: (id, imdbId, s, ep) => {
      const mediaId = imdbId || id;
      return `https://vidsrc.sh/embed/tv?imdb=${mediaId}&season=${s}&episode=${ep}`;
    },
  },
  {
    id: "autoembed-me",
    name: "Player 4",
    badge: "Backup",
    getUrl: (id, imdbId, s, ep) => {
      const mediaId = imdbId || id;
      return `https://autoembed.me/tv/imdb/${mediaId}-${s}-${ep}`;
    },
  },
  {
    id: "twoembed",
    name: "Player 5",
    badge: "Backup",
    getUrl: (id, imdbId, s, ep) => {
      const mediaId = imdbId || id;
      return `https://www.2embed.cc/embedtv/${mediaId}&s=${s}&e=${ep}`;
    },
  },
  {
    id: "smashystream",
    name: "Player 6",
    badge: "Backup",
    getUrl: (id, imdbId, s, ep) => {
      const mediaId = imdbId || id;
      return `https://player.smashystream.com/tv/${mediaId}/${s}/${ep}`;
    },
  },
];

interface WatchPlayerProps {
  series_id: number;
  imdb_id?: string | null;
  tmdb_id?: number;
  title: string;
  poster: string;
  backdrop?: string;
  totalSeasons: number;
  initialSeason?: number;
  initialEpisode?: number;
  seasons: Array<{
    season_number: number;
    name: string;
    episode_count: number;
  }>;
}

export function WatchPlayer({
  series_id,
  imdb_id,
  title,
  poster,
  backdrop,
  totalSeasons,
  initialSeason = 1,
  initialEpisode = 1,
  seasons,
}: WatchPlayerProps) {
  const { ready, get, upsert } = useSeriesSavepoints();

  const [activeServer, setActiveServer] = useState<VideoServer>(VIDEO_SERVERS[0]);
  const [selectedSeason, setSelectedSeason] = useState(initialSeason);
  const [selectedEpisode, setSelectedEpisode] = useState(initialEpisode);
  const [serverDropdownOpen, setServerDropdownOpen] = useState(false);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, []);

  const [minutesInput, setMinutesInput] = useState("");
  const [secondsInput, setSecondsInput] = useState("");
  const [savedTime, setSavedTime] = useState(0);
  const [jumpInput, setJumpInput] = useState("");

  const currentSeasonMeta = seasons.find((s) => s.season_number === selectedSeason);
  const totalEpisodesInSeason = currentSeasonMeta?.episode_count || 12;

  useEffect(() => {
    if (!ready) return;
    const sp = get(series_id);
    if (sp) {
      if (sp.season) setSelectedSeason(sp.season);
      if (sp.episode) setSelectedEpisode(sp.episode);
      if (sp.timestamp) {
        setSavedTime(sp.timestamp);
        const mins = Math.floor(sp.timestamp / 60);
        const secs = sp.timestamp % 60;
        setMinutesInput(String(mins));
        setSecondsInput(String(secs).padStart(2, "0"));
      }
    }
  }, [ready, series_id, get]);

  const handleSelectEpisode = (ep: number, season = selectedSeason) => {
    setSelectedEpisode(ep);
    setSelectedSeason(season);
    upsert(series_id, title, poster, "watching", season, ep, {
      imdb_id,
      backdrop,
      totalSeasons,
      timestamp: savedTime,
    });
  };

  const handleSaveTimestamp = () => {
    const m = parseInt(minutesInput, 10) || 0;
    const s = parseInt(secondsInput, 10) || 0;
    const totalSecs = Math.max(0, m * 60 + s);
    setSavedTime(totalSecs);
    upsert(series_id, title, poster, "watching", selectedSeason, selectedEpisode, {
      imdb_id,
      backdrop,
      totalSeasons,
      timestamp: totalSecs,
    });
  };

  const handleJumpToEpisode = (e: React.FormEvent) => {
    e.preventDefault();
    const ep = parseInt(jumpInput, 10);
    if (!isNaN(ep) && ep >= 1 && ep <= totalEpisodesInSeason) {
      handleSelectEpisode(ep);
      setJumpInput("");
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  const playerUrl = useMemo(
    () => activeServer.getUrl(series_id, imdb_id, selectedSeason, selectedEpisode),
    [activeServer, series_id, imdb_id, selectedSeason, selectedEpisode]
  );

  return (
    <div className="flex flex-col gap-3.5 sm:gap-4">
      {/* Top Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="relative">
          <button
            type="button"
            onClick={() => setServerDropdownOpen((prev) => !prev)}
            className="flex h-9 items-center gap-2 rounded-full bg-white/[0.06] px-3.5 text-xs font-medium text-white ring-1 ring-white/10 transition hover:bg-white/[0.1] cursor-pointer"
          >
            <Play className="size-3 fill-[#d6b27e] text-[#d6b27e] shrink-0" />
            <span>{activeServer.name}</span>
            <span className="rounded-full bg-[#d6b27e]/15 px-2 py-0.5 text-[10px] text-[#d6b27e]">
              {activeServer.badge}
            </span>
            <ChevronDown className="size-3.5 opacity-60 shrink-0" />
          </button>

          {serverDropdownOpen && (
            <div
              className="absolute left-0 top-full z-50 mt-1.5 w-60 rounded-2xl bg-[#222225]/98 p-1.5 shadow-2xl backdrop-blur-xl ring-1 ring-white/12"
              onMouseLeave={() => setServerDropdownOpen(false)}
            >
              <div className="px-3 py-1.5 text-[11px] font-medium text-white/45">
                Choose a player
              </div>
              <div className="flex flex-col gap-0.5 max-h-64 overflow-y-auto">
                {VIDEO_SERVERS.map((srv) => {
                  const isCurrent = srv.id === activeServer.id;
                  return (
                    <button
                      key={srv.id}
                      type="button"
                      onClick={() => {
                        setActiveServer(srv);
                        setServerDropdownOpen(false);
                      }}
                      className={`flex items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition cursor-pointer ${
                        isCurrent
                          ? "bg-[#d6b27e]/20 text-[#d6b27e] font-medium"
                          : "text-white/80 hover:bg-white/[0.07]"
                      }`}
                    >
                      <span>{srv.name}</span>
                      <span className="text-[10px] text-white/45">{srv.badge}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <a
          href={playerUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-9 items-center gap-1.5 rounded-full bg-white/[0.05] px-3.5 text-xs text-white/75 ring-1 ring-white/10 transition hover:bg-white/[0.1] hover:text-white shrink-0"
        >
          <span>Open in new tab</span>
          <ExternalLink className="size-3.5" />
        </a>
      </div>

      {/* Video Player */}
      <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black shadow-2xl ring-1 ring-white/10">
        <iframe
          key={`${activeServer.id}-s${selectedSeason}-e${selectedEpisode}`}
          src={playerUrl}
          title={`${title} S${selectedSeason} E${selectedEpisode}`}
          className="h-full w-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
          allowFullScreen
        />
      </div>

      {/* Prev / Next Episode Bar */}
      <div className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.03] p-2 ring-1 ring-white/[0.08]">
        <button
          type="button"
          onClick={() => handleSelectEpisode(selectedEpisode - 1)}
          disabled={selectedEpisode <= 1}
          aria-label="Previous episode"
          className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-white/[0.07] px-3 text-xs font-medium text-white transition hover:bg-white/[0.12] disabled:pointer-events-none disabled:opacity-30 sm:flex-initial sm:px-4 cursor-pointer"
        >
          <ChevronLeft className="size-4" />
          <span>Previous</span>
        </button>

        <div className="text-center text-xs text-white/75 px-2">
          <span className="font-medium text-white">
            Season {selectedSeason} • Episode {selectedEpisode}
          </span>
          <span className="text-white/40"> / {totalEpisodesInSeason}</span>
        </div>

        <button
          type="button"
          onClick={() => handleSelectEpisode(selectedEpisode + 1)}
          disabled={selectedEpisode >= totalEpisodesInSeason}
          aria-label="Next episode"
          className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#d6b27e] px-3 text-xs font-medium text-[#19191b] transition hover:bg-[#c89f68] disabled:pointer-events-none disabled:opacity-30 sm:flex-initial sm:px-4 cursor-pointer"
        >
          <span>Next</span>
          <ChevronRight className="size-4" />
        </button>
      </div>

      {/* Friendly Tip */}
      <div className="flex items-start gap-2.5 rounded-xl bg-white/[0.03] px-3.5 py-2.5 text-xs text-white/60 ring-1 ring-white/[0.07]">
        <Info className="size-3.5 shrink-0 text-[#d6b27e] mt-0.5" />
        <span>
          If a video doesn&apos;t start or loads slowly, try switching to another player above or opening it in a new tab.
        </span>
      </div>

      {/* Save Where You Left Off */}
      <div className="flex flex-col gap-3 rounded-xl bg-white/[0.03] p-3.5 ring-1 ring-white/[0.08] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs text-white/70">
            <Bookmark className="size-3.5 text-[#d6b27e]" />
            <span>Where you left off:</span>
          </div>

          <div className="flex items-center gap-1">
            <input
              type="number"
              inputMode="numeric"
              pattern="[0-9]*"
              min={0}
              placeholder="Min"
              value={minutesInput}
              onChange={(e) => setMinutesInput(e.target.value)}
              className="h-8 w-14 rounded-lg bg-white/[0.06] px-2 text-center text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#d6b27e]"
            />
            <span className="text-white/40">:</span>
            <input
              type="number"
              inputMode="numeric"
              pattern="[0-9]*"
              min={0}
              max={59}
              placeholder="Sec"
              value={secondsInput}
              onChange={(e) => setSecondsInput(e.target.value)}
              className="h-8 w-14 rounded-lg bg-white/[0.06] px-2 text-center text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#d6b27e]"
            />
          </div>

          <button
            type="button"
            onClick={handleSaveTimestamp}
            className="h-8 rounded-full bg-white/10 px-3.5 text-xs font-medium text-white transition hover:bg-[#d6b27e] hover:text-[#19191b] cursor-pointer"
          >
            Save time
          </button>
        </div>

        {savedTime > 0 && (
          <div className="flex items-center gap-2 text-xs text-white/60">
            <span>Saved at</span>
            <span className="rounded-full bg-[#d6b27e]/15 px-2.5 py-0.5 font-medium text-[#d6b27e]">
              {formatTime(savedTime)}
            </span>
          </div>
        )}
      </div>

      {/* Season Selector */}
      {seasons.length > 1 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          <div className="flex items-center gap-1.5 text-xs text-white/55 pr-2 shrink-0">
            <Tv className="size-3.5 text-[#d6b27e]" />
            <span>Seasons:</span>
          </div>
          {seasons.map((s) => {
            const isSelected = s.season_number === selectedSeason;
            return (
              <button
                key={s.season_number}
                type="button"
                onClick={() => {
                  setSelectedSeason(s.season_number);
                  setSelectedEpisode(1);
                  handleSelectEpisode(1, s.season_number);
                }}
                className={`h-8 rounded-full px-3.5 text-xs whitespace-nowrap transition cursor-pointer ${
                  isSelected
                    ? "bg-[#d6b27e] text-[#19191b] font-medium"
                    : "bg-white/[0.05] text-white/65 hover:bg-white/[0.1] hover:text-white"
                }`}
              >
                {s.name || `Season ${s.season_number}`}
              </button>
            );
          })}
        </div>
      )}

      {/* Episode Grid */}
      <div className="space-y-2.5 pt-1">
        <div className="flex items-center justify-between text-xs text-white/65">
          <span>Episodes</span>

          {totalEpisodesInSeason > 12 && (
            <form onSubmit={handleJumpToEpisode} className="flex items-center gap-1.5">
              <input
                type="number"
                inputMode="numeric"
                pattern="[0-9]*"
                min={1}
                max={totalEpisodesInSeason}
                placeholder="Ep"
                value={jumpInput}
                onChange={(e) => setJumpInput(e.target.value)}
                className="h-8 w-16 rounded-lg bg-white/[0.06] px-2 text-center text-xs text-white placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-[#d6b27e]"
              />
              <button
                type="submit"
                className="h-8 rounded-lg bg-white/[0.08] px-3 text-xs text-white hover:bg-white/[0.15] transition cursor-pointer"
              >
                Go
              </button>
            </form>
          )}
        </div>

        <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12 max-h-56 overflow-y-auto pr-1">
          {Array.from({ length: totalEpisodesInSeason }, (_, idx) => idx + 1).map((epNum) => {
            const isActive = epNum === selectedEpisode;
            return (
              <button
                key={epNum}
                type="button"
                onClick={() => handleSelectEpisode(epNum)}
                className={`flex h-9 items-center justify-center rounded-lg text-xs font-medium transition cursor-pointer ${
                  isActive
                    ? "bg-[#d6b27e] text-[#19191b]"
                    : "bg-white/[0.05] text-white/70 hover:bg-white/[0.12] ring-1 ring-white/[0.06]"
                }`}
              >
                {epNum}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
