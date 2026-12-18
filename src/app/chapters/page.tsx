import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BookOpen, Film, Lock, PlusCircle, Sparkles } from "lucide-react";
import {
  getAdminSettings,
  getApprovedAchievements,
  getApprovedMemories,
  getChapters,
} from "@/lib/archive-service";
import { getServerBatchPass } from "@/lib/batch-pass";
import { BIST_INSTITUTION } from "@/lib/bist-defaults";
import { SectionHeader } from "@/components/ui/EditorialPrimitives";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

export const metadata: Metadata = {
  title: "Eight Semester Chapters",
  description:
    "Four years, eight semesters, one batch at BIST Bhopal. Explore each chapter of our engineering journey.",
};

async function ChaptersTimelineContent() {
  const [chapters, memories, achievements, batchPass, settings] = await Promise.all([
    getChapters(),
    getApprovedMemories(),
    getApprovedAchievements(),
    getServerBatchPass(),
    getAdminSettings(),
  ]);

  const activeSemester =
    settings.current_active_semester ?? BIST_INSTITUTION.currentActiveSemester;

  const memoryCountBySem = new Map<number, number>();
  const photoCountBySem = new Map<number, number>();
  for (const m of memories) {
    memoryCountBySem.set(
      m.semester_number,
      (memoryCountBySem.get(m.semester_number) ?? 0) + 1
    );
    const photos = m.media.filter((item) => item.media_type === "photo").length;
    photoCountBySem.set(
      m.semester_number,
      (photoCountBySem.get(m.semester_number) ?? 0) + photos
    );
  }

  const achCountBySem = new Map<number, number>();
  for (const a of achievements) {
    if (a.semester_number) {
      achCountBySem.set(
        a.semester_number,
        (achCountBySem.get(a.semester_number) ?? 0) + 1
      );
    }
  }

  return (
    <div className="archival-grain min-h-screen py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <SectionHeader
          eyebrow={`${BIST_INSTITUTION.shortName} • Four-Year Timeline`}
          title="Eight Chapters of One Shared Journey"
          description="From the first morning through the Kokta campus gates to the final farewell signatures — every semester holds its own syllabus, professors, jokes, and turning points. Chapter titles can be updated by batch administrators."
          action={
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/rewind?to=1"
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-md border border-[#c0b199] bg-[#fffdf8] text-[#23201b] text-xs font-medium hover:bg-[#e9dfcb] transition-colors"
              >
                <Film className="w-4 h-4 text-[#b5412f]" />
                <span>Cinematic Rewind</span>
              </Link>
              <Link
                href={`/contribute?semester=${activeSemester}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-md bg-[#b5412f] text-[#faf6ee] text-xs font-medium hover:bg-[#963324] transition-colors"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Add Sem {activeSemester} Memory</span>
              </Link>
            </div>
          }
        />

        {/* Vertical Timeline Spine */}
        <div className="relative space-y-8 before:hidden md:before:block before:absolute before:left-8 before:top-4 before:bottom-4 before:w-px before:bg-[#c5b79f]">
          {chapters.map((ch) => {
            const memCount = memoryCountBySem.get(ch.semester_number) ?? 0;
            const photoCount = photoCountBySem.get(ch.semester_number) ?? 0;
            const achCount = achCountBySem.get(ch.semester_number) ?? 0;
            const isCurrent = ch.semester_number === activeSemester;
            const isFuture = ch.semester_number > activeSemester;
            const isMySemester =
              batchPass?.semesterNumber === ch.semester_number;

            return (
              <article
                key={ch.id}
                className="relative md:pl-20"
              >
                {/* Timeline node */}
                <div
                  className="hidden md:flex absolute left-4 top-6 w-8 h-8 rounded-full border-2 border-[#f7f3ea] text-[#faf7f0] items-center justify-center font-typewriter text-xs font-semibold shadow-sm"
                  style={{
                    backgroundColor: isFuture
                      ? "#766d60"
                      : ch.theme_accent || "#1c1b18",
                  }}
                >
                  {isFuture ? <Lock className="w-3.5 h-3.5" /> : ch.semester_number}
                </div>

                <div
                  className={`rounded-lg p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 ${
                    isCurrent
                      ? "scrapbook-card lantern-glow border-l-4 border-l-[#b5412f] ring-1 ring-[#f2d04b]/60"
                      : isFuture
                        ? "border border-dashed border-[#c0b199] bg-[#faf6ee]/65"
                        : "scrapbook-card"
                  }`}
                >
                  <div className="space-y-2.5 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className="font-typewriter text-[11px] uppercase tracking-wider px-2.5 py-0.5 rounded-sm text-[#faf7f0]"
                        style={{
                          backgroundColor: isFuture
                            ? "#766d60"
                            : ch.theme_accent || "#1c1b18",
                        }}
                      >
                        {ch.code}
                      </span>
                      <span className="font-typewriter text-xs text-[#7b7466]">
                        {ch.academic_period}
                      </span>
                      {isCurrent && (
                        <span className="inline-flex items-center gap-1 font-typewriter text-[11px] uppercase px-2.5 py-0.5 rounded-full bg-[#f7edd9] text-[#b5412f] border border-[#f2d04b]">
                          <Sparkles className="w-3 h-3" />
                          <span>Current Active Chapter</span>
                        </span>
                      )}
                      {isFuture && (
                        <span className="inline-flex items-center gap-1 font-typewriter text-[11px] uppercase px-2 py-0.5 rounded bg-[#e9dfcb] text-[#5c554a]">
                          <Lock className="w-3 h-3" />
                          <span>Unopened Future Chapter</span>
                        </span>
                      )}
                      {!isCurrent && isMySemester && (
                        <span className="font-typewriter text-[11px] uppercase px-2 py-0.5 rounded bg-[#f5e6e2] text-[#b5412f]">
                          Your Batch Pass ({batchPass?.batchLabel})
                        </span>
                      )}
                    </div>

                    <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1c1b18]">
                      {ch.title}
                    </h2>
                    <p className="font-editorial italic text-base text-[#a94432]">
                      {ch.subtitle}
                    </p>
                    <p className="text-sm text-[#5a554a] leading-relaxed">
                      {ch.summary}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-4 shrink-0 border-t lg:border-t-0 lg:border-l border-[#ede6d6] pt-4 lg:pt-0 lg:pl-6">
                    <div className="flex flex-wrap gap-3 font-typewriter text-xs text-[#5a554a]">
                      <span>{memCount} stories</span>
                      <span>•</span>
                      <span>{photoCount} photos</span>
                      <span>•</span>
                      <span>{achCount} milestones</span>
                    </div>

                    <Link
                      href={`/chapters/${ch.semester_number}`}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#1c1b18] text-[#faf7f0] text-xs font-medium hover:bg-[#a94432] transition-colors"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Open {ch.code}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function ChaptersPage() {
  return (
    <Suspense fallback={<PageSkeleton rows={4} />}>
      <ChaptersTimelineContent />
    </Suspense>
  );
}
