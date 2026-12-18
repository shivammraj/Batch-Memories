import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Archive,
  Mic,
  Hourglass,
  Film,
  PlusCircle,
  Lock,
  Sparkles,
  Users,
} from "lucide-react";
import {
  checkLocalCampusAssets,
  getAdminSettings,
  getApprovedMemories,
  getCampusHotspots,
  getChapters,
} from "@/lib/archive-service";
import { getServerBatchPass } from "@/lib/batch-pass";
import { BIST_INSTITUTION } from "@/lib/bist-defaults";
import { HomeCampusHero } from "@/components/campus/HomeCampusHero";
import { CampusMediaShowcase } from "@/components/campus/CampusMediaShowcase";
import { BatchPassWidget } from "@/components/batch/BatchPassWidget";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

async function HomeArchiveContent() {
  const [chapters, hotspots, memories, settings, batchPass] = await Promise.all([
    getChapters(),
    getCampusHotspots(),
    getApprovedMemories(),
    getAdminSettings(),
    getServerBatchPass(),
  ]);

  const activeSemester =
    settings.current_active_semester ?? BIST_INSTITUTION.currentActiveSemester;

  const localAssets = checkLocalCampusAssets();
  const campusGlbUrl = localAssets.localGlbPath ?? settings.campus_glb_url;
  const campusPhotoUrl =
    localAssets.localHeroPhotoPath ?? settings.campus_fallback_image_url;

  const countBySemester = new Map<number, number>();
  for (const m of memories) {
    countBySemester.set(
      m.semester_number,
      (countBySemester.get(m.semester_number) ?? 0) + 1
    );
  }

  return (
    <div className="archival-grain">
      {/* Fairytale Storybook Twilight Entrance */}
      <section className="storybook-twilight text-[#faf6ee] border-b border-[#d9ceba]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-full bg-[#faf6ee]/10 border border-[#f2d04b]/35 font-typewriter text-[11px] uppercase tracking-[0.14em] text-[#f6e3b4]">
                <Sparkles className="w-3.5 h-3.5 text-[#f2d04b]" />
                <span>
                  {BIST_INSTITUTION.defaultCohortBadge} • Current: Semester{" "}
                  {activeSemester}
                </span>
              </div>

              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[3.4rem] font-semibold text-[#faf6ee] leading-[1.1] tracking-tight">
                Batch Memories:{" "}
                <span className="italic text-[#f6d98a]">
                  Our Happily Ever After
                </span>
              </h1>

              <p className="font-editorial italic text-lg sm:text-2xl text-[#f2d04b]/95 leading-snug">
                &ldquo;{BIST_INSTITUTION.tagline}&rdquo;
              </p>

              <p className="text-sm sm:text-base text-[#e9dfcb]/90 leading-relaxed max-w-xl">
                A living storybook of engineering life at{" "}
                <strong className="font-medium text-[#faf6ee]">
                  {BIST_INSTITUTION.collegeName}
                </strong>{" "}
                — preserving our first steps in Semester 1, the friendships of
                Semester 2, the stories we&rsquo;re living right now in
                Semester {activeSemester}, and the chapters still waiting ahead.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/chapters"
                  className="inline-flex items-center gap-2 px-6 py-3.5 min-h-[44px] rounded-md bg-[#f2d04b] text-[#1c1b18] text-sm font-semibold hover:bg-[#f6dd75] transition-colors lantern-glow"
                >
                  <span>Enter Our World</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/campus"
                  className="inline-flex items-center gap-2 px-5 py-3.5 min-h-[44px] rounded-md border border-[#e9dfcb]/40 bg-[#faf6ee]/10 text-[#faf6ee] text-sm font-medium hover:bg-[#faf6ee]/20 transition-colors"
                >
                  <Compass className="w-4 h-4 text-[#f2d04b]" />
                  <span>Explore BIST Campus</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="lantern-glow rounded-md">
                <HomeCampusHero
                  campusGlbUrl={campusGlbUrl}
                  campusPhotoUrl={campusPhotoUrl}
                  hotspots={hotspots}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Batch Identity Pass (Cohort-scoped, no login wall) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-6">
        <BatchPassWidget initialPass={batchPass} compact />
      </section>

      {/* Visual 8-Semester Arc */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-b border-[#d9ceba]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="font-typewriter text-xs uppercase tracking-[0.16em] text-[#b5412f]">
              The Eight-Semester Arc
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#23201b] mt-1">
              From Orientation Day to Happily Ever After
            </h2>
            <p className="text-sm text-[#5c554a] mt-1.5 max-w-2xl">
              Rewind to Semesters 1 &amp; 2, add today&rsquo;s moments in
              Semester {activeSemester}, or peek at the unopened chapters ahead.
            </p>
          </div>
          <Link
            href="/chapters"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#b5412f] hover:underline shrink-0"
          >
            <span>Open Semester Journey</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {chapters.map((chapter) => {
            const memCount = countBySemester.get(chapter.semester_number) ?? 0;
            const isCurrent = chapter.semester_number === activeSemester;
            const isFuture = chapter.semester_number > activeSemester;

            return (
              <Link
                key={chapter.id}
                href={`/chapters/${chapter.semester_number}`}
                className={
                  isCurrent
                    ? "scrapbook-card lantern-glow rounded-md p-5 flex flex-col justify-between group border-[#b5412f] ring-1 ring-[#f2d04b]/60"
                    : isFuture
                      ? "rounded-md p-5 flex flex-col justify-between border border-dashed border-[#c0b199] bg-[#faf6ee]/60 hover:bg-[#faf6ee] transition-colors group"
                      : "scrapbook-card rounded-md p-5 flex flex-col justify-between group"
                }
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className="font-typewriter text-[11px] uppercase tracking-wider px-2 py-0.5 rounded-sm text-[#faf6ee]"
                      style={{
                        backgroundColor: isFuture
                          ? "#766d60"
                          : chapter.theme_accent || "#23201b",
                      }}
                    >
                      {chapter.code}
                    </span>
                    {isCurrent ? (
                      <span className="font-typewriter text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#f7edd9] text-[#b5412f] border border-[#f2d04b]">
                        Living Now
                      </span>
                    ) : isFuture ? (
                      <span className="inline-flex items-center gap-1 font-typewriter text-[10px] uppercase tracking-wider text-[#766d60]">
                        <Lock className="w-3 h-3" />
                        <span>Unopened</span>
                      </span>
                    ) : (
                      <span className="font-typewriter text-[11px] text-[#766d60]">
                        {chapter.academic_period}
                      </span>
                    )}
                  </div>

                  <h3 className="font-editorial text-xl font-semibold text-[#23201b] group-hover:text-[#b5412f] transition-colors">
                    {chapter.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5c554a] mt-1.5 leading-relaxed">
                    {chapter.subtitle}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-[#e9dfcb] flex items-center justify-between text-xs font-typewriter text-[#766d60]">
                  <span>
                    {isFuture
                      ? "Chapter unopened"
                      : memCount > 0
                        ? `${memCount} ${memCount === 1 ? "memory" : "memories"}`
                        : "Ready for memories"}
                  </span>
                  <span className="text-[#b5412f] group-hover:translate-x-0.5 transition-transform">
                    {isFuture ? "Preview →" : "Open →"}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Real Campus Polaroids & Clips */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <CampusMediaShowcase
          memories={memories}
          title="Campus Polaroids & Video Reels"
        />
      </section>

      {/* Storybook Spaces (Scrapbook, Voices, Time Capsule, My Batch) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-[#d9ceba]">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <Link
            href="/memories"
            className="scrapbook-card rounded-md p-6 flex flex-col justify-between group"
          >
            <div>
              <div className="w-9 h-9 rounded-sm bg-[#f5e6e2] text-[#b5412f] flex items-center justify-center mb-3">
                <Archive className="w-4 h-4" />
              </div>
              <h3 className="font-editorial text-xl font-semibold text-[#23201b] group-hover:text-[#b5412f]">
                The Batch Scrapbook
              </h3>
              <p className="text-sm text-[#5c554a] mt-1.5 leading-relaxed">
                Polaroids, diary notes, canteen tales, and the moments nobody
                photographed.
              </p>
            </div>
            <span className="mt-4 font-typewriter text-xs text-[#b5412f]">
              Open Scrapbook →
            </span>
          </Link>

          <Link
            href="/voices"
            className="scrapbook-card rounded-md p-6 flex flex-col justify-between group"
          >
            <div>
              <div className="w-9 h-9 rounded-sm bg-[#e6eee9] text-[#4e6b4a] flex items-center justify-center mb-3">
                <Mic className="w-4 h-4" />
              </div>
              <h3 className="font-editorial text-xl font-semibold text-[#23201b] group-hover:text-[#b5412f]">
                Voices of Our Batch
              </h3>
              <p className="text-sm text-[#5c554a] mt-1.5 leading-relaxed">
                Audio stories, classroom laughs, and late-night voice notes from
                BIST friends.
              </p>
            </div>
            <span className="mt-4 font-typewriter text-xs text-[#4e6b4a]">
              Listen now →
            </span>
          </Link>

          <Link
            href="/time-capsule"
            className="scrapbook-card rounded-md p-6 flex flex-col justify-between group"
          >
            <div>
              <div className="w-9 h-9 rounded-sm bg-[#f7edd9] text-[#b57c2e] flex items-center justify-center mb-3">
                <Hourglass className="w-4 h-4" />
              </div>
              <h3 className="font-editorial text-xl font-semibold text-[#23201b] group-hover:text-[#b5412f]">
                Sealed Time Capsule
              </h3>
              <p className="text-sm text-[#5c554a] mt-1.5 leading-relaxed">
                Letters sealed for future selves and the batch — locked by RLS
                until unlock day.
              </p>
            </div>
            <span className="mt-4 font-typewriter text-xs text-[#b57c2e]">
              Seal a letter →
            </span>
          </Link>

          <Link
            href="/rewind"
            className="rounded-md p-6 bg-[#1d1814] text-[#faf6ee] border border-[#3a3128] hover:border-[#f2d04b] transition-colors flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="w-9 h-9 rounded-sm bg-[#2c241d] text-[#f2d04b] flex items-center justify-center">
                  <Film className="w-4 h-4" />
                </div>
                <Users className="w-4 h-4 text-[#c0b199]" />
              </div>
              <h3 className="font-editorial text-xl font-semibold text-[#faf6ee]">
                Cinematic Rewind
              </h3>
              <p className="text-sm text-[#d9ceba] mt-1.5 leading-relaxed">
                Rewind from Semester 3 back to day one with nostalgic film
                transitions.
              </p>
            </div>
            <span className="mt-4 font-typewriter text-xs text-[#f2d04b]">
              Begin rewind →
            </span>
          </Link>
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/contribute"
            className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-md bg-[#b5412f] text-[#faf6ee] text-sm font-medium hover:bg-[#963324] transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add a Memory to Semester {activeSemester}</span>
          </Link>
        </div>
      </section>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<PageSkeleton rows={4} />}>
      <HomeArchiveContent />
    </Suspense>
  );
}
