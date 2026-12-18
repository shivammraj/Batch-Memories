"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Play, Pause, Mic, MapPin, Volume2 } from "lucide-react";
import { AudioMemoryRecord, SemesterChapter } from "@/types/domain";
import { EmptyArchiveNotice } from "@/components/ui/EditorialPrimitives";
import { ReportButton } from "@/components/memories/ReportButton";
import { cn, formatDuration } from "@/lib/utils";

function AudioCard({
  item,
  isPlaying,
  onTogglePlay,
  isAuthenticated,
}: {
  item: AudioMemoryRecord;
  isPlaying: boolean;
  onTogglePlay: (id: string) => void;
  isAuthenticated: boolean;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(item.duration_seconds ?? 0);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    if (isPlaying) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [isPlaying]);

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <article className="scrapbook-card rounded-lg p-6 space-y-4">
      <audio
        ref={audioRef}
        src={item.audio_url}
        preload="metadata"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          if (e.currentTarget.duration && Number.isFinite(e.currentTarget.duration)) {
            setDuration(e.currentTarget.duration);
          }
        }}
        onEnded={() => onTogglePlay(item.id)}
      />

      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="font-typewriter text-[11px] uppercase tracking-wider px-2 py-0.5 rounded bg-[#e6eee9] text-[#2f4f3e]">
            Sem {item.semester_number} • {item.prompt_topic}
          </span>
          <h2 className="font-editorial text-xl font-semibold text-[#1c1b18] mt-2">
            {item.title}
          </h2>
          {item.description ? (
            <p className="text-sm text-[#5a554a] mt-1">{item.description}</p>
          ) : null}
        </div>
      </div>

      {/* Custom Player */}
      <div className="p-3.5 rounded-md bg-[#faf7f0] border border-[#ddd3c0] flex items-center gap-3">
        <button
          type="button"
          onClick={() => onTogglePlay(item.id)}
          aria-label={isPlaying ? `Pause ${item.title}` : `Play ${item.title}`}
          className="w-10 h-10 rounded-full bg-[#1c1b18] text-[#faf7f0] hover:bg-[#a94432] transition-colors flex items-center justify-center shrink-0"
        >
          {isPlaying ? (
            <Pause className="w-4 h-4" />
          ) : (
            <Play className="w-4 h-4 ml-0.5" />
          )}
        </button>

        <div className="flex-1 space-y-1">
          <input
            type="range"
            min={0}
            max={duration || 100}
            value={currentTime}
            onChange={(e) => {
              const next = Number(e.target.value);
              setCurrentTime(next);
              if (audioRef.current) audioRef.current.currentTime = next;
            }}
            aria-label={`Seek ${item.title}`}
            className="w-full accent-[#2f4f3e] cursor-pointer"
          />
          <div className="flex items-center justify-between font-typewriter text-[11px] text-[#7b7466]">
            <span>{formatDuration(currentTime)}</span>
            <span className="inline-flex items-center gap-1">
              <Volume2 className="w-3 h-3" />
              {Math.round(progress)}%
            </span>
            <span>{formatDuration(duration)}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#ede6d6] text-xs font-typewriter text-[#7b7466]">
        <div className="flex flex-wrap items-center gap-3">
          <span>
            Speaker:{" "}
            {item.is_anonymous
              ? "Anonymous Batchmate"
              : item.speaker_display_name || "Batch Member"}
          </span>
          {item.location_name ? (
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {item.location_name}
            </span>
          ) : null}
        </div>
        <ReportButton
          targetType="audio"
          targetId={item.id}
          isAuthenticated={isAuthenticated}
        />
      </div>
    </article>
  );
}

export function AudioVoicesClient({
  audioMemories,
  chapters,
  isAuthenticated,
}: {
  audioMemories: AudioMemoryRecord[];
  chapters: SemesterChapter[];
  isAuthenticated: boolean;
}) {
  const [selectedSem, setSelectedSem] = useState<number | "all">("all");
  const [playingId, setPlayingId] = useState<string | null>(null);

  const visible = audioMemories.filter((a) =>
    selectedSem === "all" ? true : a.semester_number === selectedSem
  );

  function handleToggle(id: string) {
    setPlayingId((prev) => (prev === id ? null : id));
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedSem("all")}
            className={cn(
              "px-3 py-1.5 rounded-full text-xs font-medium border shrink-0",
              selectedSem === "all"
                ? "bg-[#1c1b18] text-[#faf7f0] border-[#1c1b18]"
                : "bg-[#fffdf8] text-[#5a554a] border-[#ddd3c0]"
            )}
          >
            All Semesters
          </button>
          {chapters.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => setSelectedSem(ch.semester_number)}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-medium border shrink-0",
                selectedSem === ch.semester_number
                  ? "bg-[#2f4f3e] text-[#faf7f0] border-[#2f4f3e]"
                  : "bg-[#fffdf8] text-[#5a554a] border-[#ddd3c0]"
              )}
            >
              {ch.code}
            </button>
          ))}
        </div>

        <Link
          href="/contribute?type=audio"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#a94432] text-[#faf7f0] text-xs font-medium hover:bg-[#8e3627]"
        >
          <Mic className="w-3.5 h-3.5" />
          <span>Record or Upload Voice Note</span>
        </Link>
      </div>

      {visible.length === 0 ? (
        <EmptyArchiveNotice
          title="No voice memories published yet"
          message="Voices of Our Batch preserves real recordings — classroom stories, messages to friends, funny incidents, and farewell thoughts. Never AI-cloned voices."
          ctaHref="/contribute?type=audio"
          ctaLabel="Record a Voice Memory"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {visible.map((item) => (
            <AudioCard
              key={item.id}
              item={item}
              isPlaying={playingId === item.id}
              onTogglePlay={handleToggle}
              isAuthenticated={isAuthenticated}
            />
          ))}
        </div>
      )}
    </div>
  );
}
