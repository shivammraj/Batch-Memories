"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Play,
  Pause,
  PlusCircle,
  Film,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  AdminSettings,
  AudioMemoryRecord,
  MemoryRecord,
  SemesterChapter,
} from "@/types/domain";
import { BIST_INSTITUTION } from "@/lib/bist-defaults";
import { cn } from "@/lib/utils";

export function RewindExperienceClient({
  chapters,
  memories,
  audioMemories,
  settings,
  initialSemester,
}: {
  chapters: SemesterChapter[];
  memories: MemoryRecord[];
  audioMemories: AudioMemoryRecord[];
  settings: AdminSettings;
  initialSemester?: number;
}) {
  // Slide 0 = Opening, Slides 1..8 = Semesters 1..8, Slide 9 = Closing
  const [slideIndex, setSlideIndex] = useState(() =>
    initialSemester && initialSemester >= 1 && initialSemester <= chapters.length
      ? initialSemester
      : 0
  );
  const [autoPlay, setAutoPlay] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);

  function playRewindCue(direction: "back" | "forward") {
    if (!soundEnabled || typeof window === "undefined") return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(
        direction === "back" ? 520 : 390,
        ctx.currentTime
      );
      osc.frequency.exponentialRampToValueAtTime(
        direction === "back" ? 260 : 520,
        ctx.currentTime + 0.16
      );
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.18);
    } catch {
      // Ignore audio context restrictions
    }
  }

  const totalSlides = chapters.length + 2; // 10 slides

  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => {
        if (prev >= totalSlides - 1) {
          setAutoPlay(false);
          return prev;
        }
        return prev + 1;
      });
    }, 6500);
    return () => window.clearInterval(timer);
  }, [autoPlay, totalSlides]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "ArrowRight") {
        setAutoPlay(false);
        setSlideIndex((i) => Math.min(totalSlides - 1, i + 1));
      } else if (e.key === "ArrowLeft") {
        setAutoPlay(false);
        setSlideIndex((i) => Math.max(0, i - 1));
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [totalSlides]);

  const activeChapter =
    slideIndex >= 1 && slideIndex <= chapters.length
      ? chapters[slideIndex - 1]
      : null;

  const chapterMemories = activeChapter
    ? memories.filter((m) => m.semester_number === activeChapter.semester_number)
    : [];
  const chapterAudio = activeChapter
    ? audioMemories.filter(
        (a) => a.semester_number === activeChapter.semester_number
      )
    : [];
  const chapterPhotos = chapterMemories.flatMap((m) =>
    m.media.filter((med) => med.media_type === "photo" && med.public_url)
  );

  function replayStory() {
    setAutoPlay(false);
    setSlideIndex(0);
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#151412] text-[#f3ede2] flex flex-col justify-between py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      {/* Top Progress Reel */}
      <div className="max-w-5xl w-full mx-auto space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-typewriter text-xs uppercase tracking-[0.15em] text-[#d99b4e]">
            <Film className="w-4 h-4" />
            <span>{BIST_INSTITUTION.shortName} • Four-Year Documentary Rewind</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#3e3a32] bg-[#201e1b] text-xs font-typewriter hover:border-[#d99b4e]"
              aria-label={soundEnabled ? "Mute rewind sound" : "Enable rewind sound"}
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-[#d99b4e]" />
                  <span>Sound On</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-[#9a9284]" />
                  <span>Muted</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                playRewindCue("forward");
                setAutoPlay((p) => !p);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#3e3a32] bg-[#201e1b] text-xs font-typewriter hover:border-[#d99b4e]"
            >
              {autoPlay ? (
                <>
                  <Pause className="w-3.5 h-3.5 text-[#d99b4e]" />
                  <span>Pause Reel</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-[#d99b4e]" />
                  <span>Auto-Advance</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* 10-step progress strip */}
        <div className="grid grid-cols-10 gap-1.5" role="tablist" aria-label="Rewind chapters">
          {Array.from({ length: totalSlides }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setAutoPlay(false);
                setSlideIndex(idx);
              }}
              aria-label={
                idx === 0
                  ? "Opening"
                  : idx === totalSlides - 1
                  ? "Closing"
                  : `Semester ${idx}`
              }
              className={cn(
                "h-1.5 rounded-full transition-colors cursor-pointer",
                idx === slideIndex
                  ? "bg-[#d99b4e]"
                  : idx < slideIndex
                  ? "bg-[#a94432]"
                  : "bg-[#2f2c26] hover:bg-[#5a554a]"
              )}
            />
          ))}
        </div>
      </div>

      {/* Main Screening Frame */}
      <div className="max-w-5xl w-full mx-auto my-8 flex-1 flex items-center">
        <AnimatePresence mode="wait">
          {slideIndex === 0 && (
            <motion.section
              key="opening"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.45 }}
              className="w-full text-center py-12 sm:py-20 space-y-6"
            >
              <p className="font-typewriter text-xs uppercase tracking-[0.2em] text-[#d99b4e]">
                {BIST_INSTITUTION.collegeName}
              </p>
              <h1 className="font-editorial text-4xl sm:text-6xl font-semibold text-[#faf7f0]">
                {settings.rewind_opening_line}
              </h1>
              <p className="text-base sm:text-lg text-[#c7bfb0] max-w-xl mx-auto leading-relaxed">
                Eight semesters through the Kokta campus — told through the real
                photographs, classroom notes, voice recordings, and stories our
                batch saved.
              </p>
              <div className="pt-4">
                <button
                  type="button"
                  onClick={() => setSlideIndex(1)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#a94432] text-[#faf7f0] text-sm font-medium hover:bg-[#8e3627] transition-colors"
                >
                  <span>Begin Semester I</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.section>
          )}

          {activeChapter && (
            <motion.section
              key={`sem-${activeChapter.semester_number}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4 }}
              className="w-full rounded-lg border border-[#2f2c26] bg-[#1d1b18] p-6 sm:p-10 space-y-8"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#2f2c26] pb-6">
                <div>
                  <span className="font-typewriter text-xs uppercase tracking-[0.16em] text-[#d99b4e]">
                    {activeChapter.code} • {activeChapter.academic_period}
                  </span>
                  <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#faf7f0] mt-1">
                    {activeChapter.title}
                  </h2>
                  <p className="font-editorial italic text-lg text-[#c7bfb0] mt-1">
                    {activeChapter.subtitle}
                  </p>
                </div>

                <Link
                  href={`/chapters/${activeChapter.semester_number}`}
                  className="font-typewriter text-xs text-[#d99b4e] hover:underline shrink-0"
                >
                  Open full chapter →
                </Link>
              </div>

              <p className="text-sm sm:text-base text-[#dcd5c7] leading-relaxed max-w-3xl">
                {activeChapter.summary}
              </p>

              {/* Real photos from this semester */}
              {chapterPhotos.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {chapterPhotos.slice(0, 3).map((p) => (
                    <div
                      key={p.id}
                      className="rounded overflow-hidden border border-[#3e3a32] bg-[#151412]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.public_url!}
                        alt={p.caption || activeChapter.title}
                        className="w-full h-44 object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Real student messages & stories */}
              {chapterMemories.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {chapterMemories.slice(0, 4).map((mem) => (
                    <div
                      key={mem.id}
                      className="p-4 rounded bg-[#151412] border border-[#2f2c26] space-y-1.5"
                    >
                      <p className="font-editorial text-lg font-semibold text-[#faf7f0]">
                        {mem.title}
                      </p>
                      <p className="text-xs sm:text-sm text-[#c7bfb0] line-clamp-3">
                        {mem.story}
                      </p>
                      <p className="font-typewriter text-[11px] text-[#8d8577]">
                        —{" "}
                        {mem.is_anonymous
                          ? "Anonymous Batchmate"
                          : mem.display_author_name || "Batch Contributor"}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-5 rounded border border-dashed border-[#3e3a32] bg-[#151412] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-xs sm:text-sm text-[#9a9284]">
                    No real student stories or photos have been approved for{" "}
                    {activeChapter.code} yet. Rewind populates automatically as
                    submissions are approved.
                  </p>
                  <Link
                    href={`/contribute?semester=${activeChapter.semester_number}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-[#a94432] text-[#faf7f0] text-xs font-medium shrink-0"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>Contribute</span>
                  </Link>
                </div>
              )}

              {/* Real Audio from this semester */}
              {chapterAudio.length > 0 && (
                <div className="p-4 rounded bg-[#151412] border border-[#2f2c26] space-y-2">
                  <p className="font-typewriter text-xs text-[#d99b4e]">
                    Voice from {activeChapter.code}: {chapterAudio[0].title}
                  </p>
                  <audio controls src={chapterAudio[0].audio_url} className="w-full" />
                </div>
              )}
            </motion.section>
          )}

          {slideIndex === totalSlides - 1 && (
            <motion.section
              key="closing"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.5 }}
              className="w-full text-center py-12 sm:py-20 space-y-8"
            >
              <p className="font-typewriter text-xs uppercase tracking-[0.2em] text-[#d99b4e]">
                {BIST_INSTITUTION.collegeName}
              </p>
              <blockquote className="font-editorial text-2xl sm:text-4xl font-semibold text-[#faf7f0] max-w-3xl mx-auto leading-snug">
                &ldquo;{settings.rewind_closing_line_1}&rdquo;
              </blockquote>
              <p className="font-editorial italic text-xl sm:text-2xl text-[#d99b4e] max-w-2xl mx-auto">
                {settings.rewind_closing_line_2}
              </p>

              <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={replayStory}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#a94432] text-[#faf7f0] text-sm font-medium hover:bg-[#8e3627] transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Replay Our Story</span>
                </button>
                <Link
                  href="/time-capsule"
                  className="px-6 py-3 rounded-md border border-[#3e3a32] text-[#f3ede2] text-sm font-medium hover:border-[#d99b4e]"
                >
                  Visit Time Capsule
                </Link>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Controls */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between gap-4 pt-4 border-t border-[#2f2c26]">
        <button
          type="button"
          disabled={slideIndex === 0}
          onClick={() => {
            setAutoPlay(false);
            setSlideIndex((i) => Math.max(0, i - 1));
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-[#3e3a32] text-xs font-medium disabled:opacity-35 hover:border-[#d99b4e]"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Previous</span>
        </button>

        <span className="font-typewriter text-xs text-[#9a9284]">
          {slideIndex === 0
            ? "Prologue"
            : slideIndex === totalSlides - 1
            ? "Epilogue"
            : `Chapter ${slideIndex} of ${chapters.length}`}
        </span>

        <button
          type="button"
          disabled={slideIndex === totalSlides - 1}
          onClick={() => {
            setAutoPlay(false);
            setSlideIndex((i) => Math.min(totalSlides - 1, i + 1));
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#f3ede2] text-[#151412] text-xs font-medium disabled:opacity-35 hover:bg-[#d99b4e]"
        >
          <span>Next</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
