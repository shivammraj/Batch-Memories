import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  MapPin,
  PlusCircle,
  Award,
  Camera,
  BookOpen,
  Film,
  Lock,
} from "lucide-react";
import {
  getAdminSettings,
  getApprovedAchievements,
  getApprovedMemories,
  getChapterByNumber,
  getChapters,
  getSemesterVibeAggregates,
} from "@/lib/archive-service";
import { getAuthenticatedContext } from "@/lib/auth";
import { getVisitorTokenHash } from "@/lib/batch-pass";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import {
  ACHIEVEMENT_CATEGORIES,
  BIST_INSTITUTION,
  BIST_OFFICIAL_EVENTS,
  DEFAULT_CHAPTERS,
  MEMORY_CATEGORY_META,
  SEMESTER_CURATED_PROMPTS,
} from "@/lib/bist-defaults";
import { formatDateShort } from "@/lib/utils";
import { EmptyArchiveNotice } from "@/components/ui/EditorialPrimitives";
import { PageSkeleton } from "@/components/ui/PageSkeleton";
import { SemesterVibeMachine } from "@/components/poll/SemesterVibeMachine";

export async function generateStaticParams() {
  return [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ id: String(n) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const num = Number.parseInt(id, 10);
  const chapter = DEFAULT_CHAPTERS.find((c) => c.semester_number === num) ?? null;
  if (!chapter) return { title: "Chapter Not Found" };
  return {
    title: `${chapter.code}: ${chapter.title}`,
    description: chapter.subtitle,
  };
}

async function VibeMachineContainer({
  semesterNumber,
  semesterTitle,
}: {
  semesterNumber: number;
  semesterTitle: string;
}) {
  const [aggregates, authCtx, visitorHash] = await Promise.all([
    getSemesterVibeAggregates(semesterNumber),
    getAuthenticatedContext(),
    getVisitorTokenHash(),
  ]);

  let hasVoted = false;
  const adminClient = createAdminSupabaseClient();
  if (adminClient && (authCtx?.userId || visitorHash)) {
    const query = adminClient
      .from("poll_eligibility")
      .select("id")
      .eq("semester_number", semesterNumber);

    const { data } = authCtx?.userId
      ? await query.eq("user_id", authCtx.userId).maybeSingle()
      : await query.eq("visitor_token_hash", visitorHash!).maybeSingle();

    hasVoted = Boolean(data);
  }

  return (
    <SemesterVibeMachine
      semesterNumber={semesterNumber}
      semesterTitle={semesterTitle}
      initialAggregates={aggregates}
      hasVotedThisSemester={hasVoted}
    />
  );
}

async function ChapterDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const semesterNumber = Number.parseInt(id, 10);
  if (!Number.isFinite(semesterNumber) || semesterNumber < 1 || semesterNumber > 8) {
    notFound();
  }

  const [chapter, allChapters, memories, achievements, settings] = await Promise.all([
    getChapterByNumber(semesterNumber),
    getChapters(),
    getApprovedMemories({ semesterNumber }),
    getApprovedAchievements(),
    getAdminSettings(),
  ]);

  const activeSemester =
    settings.current_active_semester ?? BIST_INSTITUTION.currentActiveSemester;
  const isFutureChapter = semesterNumber > activeSemester;

  if (!chapter) {
    notFound();
  }

  const semesterAchievements = achievements.filter(
    (a) => a.semester_number === semesterNumber
  );

  const photos = memories.flatMap((m) =>
    m.media
      .filter((item) => item.media_type === "photo")
      .map((item) => ({
        ...item,
        memoryTitle: m.title,
        memoryId: m.id,
        locationName: m.location_name,
      }))
  );

  const videos = memories.flatMap((m) =>
    m.media
      .filter((item) => item.media_type === "video")
      .map((item) => ({
        ...item,
        memoryTitle: m.title,
        memoryId: m.id,
      }))
  );

  const facultyMemories = memories.filter(
    (m) => m.category === "faculty-memories"
  );
  const classroomAndCanteen = memories.filter((m) =>
    [
      "canteen-chronicles",
      "backbench-chronicles",
      "attendance-diaries",
      "practical-viva",
      "friend-groups",
      "vacation-chronicles",
      "unwritten-timetable",
      "general",
    ].includes(m.category)
  );

  const chapterCampusEvents = BIST_OFFICIAL_EVENTS.filter((evt) =>
    evt.semesters.includes(semesterNumber)
  );

  const prevSem = semesterNumber > 1 ? semesterNumber - 1 : null;
  const nextSem = semesterNumber < 8 ? semesterNumber + 1 : null;

  return (
    <div className="archival-grain min-h-screen pb-20">
      {/* Chapter Top Bar */}
      <div className="sticky top-16 z-30 bg-[#f7f3ea]/95 backdrop-blur-md border-b border-[#ddd3c0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between text-xs font-typewriter">
          <Link
            href="/chapters"
            className="inline-flex items-center gap-1.5 text-[#5a554a] hover:text-[#1c1b18]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All 8 Chapters</span>
          </Link>

          <div className="flex items-center gap-3">
            {prevSem ? (
              <Link
                href={`/chapters/${prevSem}`}
                className="px-2.5 py-1 rounded border border-[#ddd3c0] hover:bg-[#ede6d6]"
              >
                ← Sem {prevSem}
              </Link>
            ) : null}
            <span className="text-[#1c1b18] font-semibold">{chapter.code}</span>
            {nextSem ? (
              <Link
                href={`/chapters/${nextSem}`}
                className="px-2.5 py-1 rounded border border-[#ddd3c0] hover:bg-[#ede6d6]"
              >
                Sem {nextSem} →
              </Link>
            ) : null}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-14">
        {/* Chapter Hero */}
        <header className="scrapbook-card rounded-lg p-6 sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <span
                className="font-typewriter text-xs uppercase tracking-wider px-2.5 py-1 rounded-sm text-[#faf7f0]"
                style={{ backgroundColor: chapter.theme_accent || "#1c1b18" }}
              >
                Chapter {chapter.semester_number} of {allChapters.length}
              </span>
              <span className="font-typewriter text-xs text-[#7b7466]">
                {chapter.academic_period}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {semesterNumber < activeSemester && (
                <Link
                  href={`/rewind?to=${semesterNumber}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[#c0b199] bg-[#fffdf8] text-[#23201b] text-xs font-medium hover:bg-[#e9dfcb] transition-colors"
                >
                  <Film className="w-3.5 h-3.5 text-[#b5412f]" />
                  <span>Film Rewind</span>
                </Link>
              )}
              <Link
                href={`/contribute?semester=${chapter.semester_number}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#a94432] text-[#faf7f0] text-xs font-medium hover:bg-[#8e3627] transition-colors"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Submit to {chapter.code}</span>
              </Link>
            </div>
          </div>

          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#1c1b18] mt-5">
            {chapter.title}
          </h1>
          <p className="font-editorial italic text-xl text-[#a94432] mt-2">
            {chapter.subtitle}
          </p>
          <p className="text-base text-[#5a554a] mt-4 max-w-3xl leading-relaxed">
            {chapter.summary}
          </p>

          {isFutureChapter && (
            <div className="mt-6 rounded-md border border-dashed border-[#c0b199] bg-[#faf6ee] p-4 flex items-start gap-3">
              <Lock className="w-4 h-4 text-[#766d60] mt-0.5 shrink-0" />
              <div className="text-xs sm:text-sm text-[#5c554a]">
                <strong className="text-[#23201b]">Unopened Future Chapter:</strong>{" "}
                Our batch is currently in Semester {activeSemester}. This
                chapter will open as we step into Semester {semesterNumber}.
              </div>
            </div>
          )}

          {/* Curated Memory Prompts for This Semester */}
          {(SEMESTER_CURATED_PROMPTS[semesterNumber] ?? []).length > 0 && (
            <div className="mt-6 pt-5 border-t border-[#e9dfcb] space-y-3">
              <p className="font-typewriter text-[11px] uppercase tracking-wider text-[#b5412f]">
                Memory Prompts for {chapter.code} — Click Any Prompt to Contribute
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {(SEMESTER_CURATED_PROMPTS[semesterNumber] ?? []).map((grp) => (
                  <div
                    key={grp.group}
                    className="rounded-md border border-[#d9ceba] bg-[#faf6ee] p-3.5 space-y-2"
                  >
                    <p className="font-editorial text-base font-semibold text-[#23201b]">
                      {grp.group}
                    </p>
                    <ul className="space-y-1.5">
                      {grp.prompts.map((promptText) => (
                        <li key={promptText}>
                          <Link
                            href={`/contribute?semester=${semesterNumber}&category=${encodeURIComponent(
                              grp.category
                            )}`}
                            className="text-xs text-[#5c554a] hover:text-[#b5412f] hover:underline flex items-start gap-1.5"
                          >
                            <span className="text-[#b5412f] shrink-0">→</span>
                            <span>{promptText}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {chapterCampusEvents.length > 0 && (
            <div className="mt-6 pt-5 border-t border-[#e9dfcb] space-y-2.5">
              <p className="font-typewriter text-[11px] uppercase tracking-wider text-[#4a6a8a]">
                Verified BIST Campus Traditions in This Semester
              </p>
              <div className="flex flex-wrap gap-2">
                {chapterCampusEvents.map((evt) => (
                  <Link
                    key={evt.id}
                    href="/seniors"
                    className="px-3 py-1.5 rounded bg-[#faf6ee] border border-[#d9ceba] text-xs text-[#23201b] hover:border-[#b5412f]"
                  >
                    <strong>{evt.title}</strong>{" "}
                    <span className="text-[#766d60]">({evt.yearsObserved})</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </header>

        {/* Photographs & Videos */}
        <section className="space-y-6">
          <div className="flex items-center justify-between border-b border-[#ddd3c0] pb-3">
            <div>
              <p className="font-typewriter text-[11px] uppercase tracking-wider text-[#a94432]">
                Contact Sheet
              </p>
              <h2 className="font-editorial text-2xl font-semibold text-[#1c1b18]">
                Photographs &amp; Videos
              </h2>
            </div>
            <span className="font-typewriter text-xs text-[#7b7466]">
              {photos.length} photos • {videos.length} videos
            </span>
          </div>

          {photos.length === 0 && videos.length === 0 ? (
            <EmptyArchiveNotice
              title={`No photographs or videos uploaded for ${chapter.code} yet`}
              message="Real student photographs and short clips from this semester will appear here once submitted and approved by a batch moderator."
              ctaHref={`/contribute?semester=${chapter.semester_number}`}
              ctaLabel={`Upload to ${chapter.code}`}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {photos.map((photo) => (
                <Link
                  key={photo.id}
                  href={`/memories/${photo.memoryId}`}
                  className="photo-frame rounded-sm group block"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#ede6d6]">
                    {photo.public_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={photo.public_url}
                        alt={photo.caption || photo.memoryTitle}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-[#7b7466]">
                        <Camera className="w-5 h-5 mr-1.5" /> Image pending URL
                      </div>
                    )}
                  </div>
                  <div className="pt-2.5">
                    <p className="font-handwritten text-lg text-[#1c1b18] leading-tight">
                      {photo.caption || photo.memoryTitle}
                    </p>
                    {photo.locationName ? (
                      <p className="font-typewriter text-[11px] text-[#7b7466] mt-1 flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        <span>{photo.locationName}</span>
                      </p>
                    ) : null}
                  </div>
                </Link>
              ))}

              {videos.map((vid) => (
                <div key={vid.id} className="photo-frame rounded-sm">
                  <div className="aspect-[4/3] w-full bg-[#151412] overflow-hidden">
                    {vid.public_url ? (
                      <video
                        controls
                        preload="metadata"
                        className="w-full h-full object-cover"
                        src={vid.public_url}
                      />
                    ) : null}
                  </div>
                  <div className="pt-2.5 flex items-center justify-between gap-2">
                    <p className="font-handwritten text-lg text-[#1c1b18]">
                      {vid.caption || vid.memoryTitle}
                    </p>
                    <Link
                      href={`/memories/${vid.memoryId}`}
                      className="font-typewriter text-[11px] text-[#a94432] hover:underline shrink-0"
                    >
                      Open →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Stories, Canteen, Backbench, Attendance, Practicals & Friendships */}
        <section className="space-y-6">
          <div className="flex items-center justify-between border-b border-[#ddd3c0] pb-3">
            <div>
              <p className="font-typewriter text-[11px] uppercase tracking-wider text-[#a94432]">
                Student Stories &amp; Incidents
              </p>
              <h2 className="font-editorial text-2xl font-semibold text-[#1c1b18]">
                Stories, Friendship &amp; Everyday College Life
              </h2>
            </div>
            <Link
              href={`/memories?semester=${chapter.semester_number}`}
              className="font-typewriter text-xs text-[#a94432] hover:underline"
            >
              Filter in Archive →
            </Link>
          </div>

          {classroomAndCanteen.length === 0 ? (
            <EmptyArchiveNotice
              title={`No written stories archived for ${chapter.code} yet`}
              message="Share a real canteen conversation, backbench incident, attendance story, lab viva memory, or vacation story from this semester."
              ctaHref={`/contribute?semester=${chapter.semester_number}`}
              ctaLabel="Write a Semester Story"
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {classroomAndCanteen.map((mem) => {
                const catMeta = MEMORY_CATEGORY_META[mem.category];
                return (
                  <Link
                    key={mem.id}
                    href={`/memories/${mem.id}`}
                    className="scrapbook-card rounded-md p-6 flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                        <span className="font-typewriter text-[11px] uppercase tracking-wider px-2 py-0.5 rounded bg-[#ede6d6] text-[#5a554a]">
                          {catMeta?.label ?? mem.category}
                        </span>
                        {mem.event_date ? (
                          <span className="font-typewriter text-[11px] text-[#7b7466] flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {formatDateShort(mem.event_date)}
                          </span>
                        ) : null}
                      </div>
                      <h3 className="font-editorial text-xl font-semibold text-[#1c1b18] group-hover:text-[#a94432] transition-colors">
                        {mem.title}
                      </h3>
                      <p className="text-sm text-[#5a554a] mt-2 line-clamp-3 leading-relaxed">
                        {mem.story}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-[#ede6d6] flex items-center justify-between text-xs font-typewriter text-[#7b7466]">
                      <span>
                        {mem.is_anonymous
                          ? "Anonymous Batchmate"
                          : mem.display_author_name || "Batch Contributor"}
                      </span>
                      <span className="text-[#a94432]">Read story →</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Faculty Memories */}
        <section className="space-y-6">
          <div className="flex items-center justify-between border-b border-[#ddd3c0] pb-3">
            <div>
              <p className="font-typewriter text-[11px] uppercase tracking-wider text-[#2f4f3e]">
                Respectful Classroom Recollections
              </p>
              <h2 className="font-editorial text-2xl font-semibold text-[#1c1b18]">
                Faculty Memories &amp; Lessons Learned
              </h2>
            </div>
            <Link
              href={`/contribute?semester=${chapter.semester_number}&category=faculty-memories`}
              className="font-typewriter text-xs text-[#2f4f3e] hover:underline"
            >
              Add Faculty Memory →
            </Link>
          </div>

          {facultyMemories.length === 0 ? (
            <div className="scrapbook-card rounded-md p-6 text-sm text-[#5a554a] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <BookOpen className="w-5 h-5 text-[#2f4f3e] shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-[#1c1b18]">
                    No faculty memories archived for {chapter.code} yet.
                  </p>
                  <p className="text-xs text-[#7b7466] mt-0.5">
                    Share iconic teaching lines, gratitude messages, or lighthearted
                    classroom moments respectfully.
                  </p>
                </div>
              </div>
              <Link
                href={`/contribute?semester=${chapter.semester_number}&category=faculty-memories`}
                className="px-3.5 py-2 rounded-md border border-[#c5b79f] bg-[#faf7f0] text-xs font-medium text-[#1c1b18] hover:bg-[#ede6d6] shrink-0"
              >
                Share Memory
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {facultyMemories.map((mem) => (
                <Link
                  key={mem.id}
                  href={`/memories/${mem.id}`}
                  className="scrapbook-card rounded-md p-6 border-l-4 border-l-[#2f4f3e]"
                >
                  <h3 className="font-editorial text-lg font-semibold text-[#1c1b18]">
                    {mem.title}
                  </h3>
                  <p className="text-sm text-[#5a554a] mt-2 leading-relaxed">
                    {mem.story}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Projects & Achievements */}
        <section className="space-y-6">
          <div className="flex items-center justify-between border-b border-[#ddd3c0] pb-3">
            <div>
              <p className="font-typewriter text-[11px] uppercase tracking-wider text-[#b57c2e]">
                Projects, Hackathons &amp; Milestones
              </p>
              <h2 className="font-editorial text-2xl font-semibold text-[#1c1b18]">
                Semester Achievements
              </h2>
            </div>
            <Link
              href="/achievements"
              className="font-typewriter text-xs text-[#a94432] hover:underline"
            >
              View All Achievements →
            </Link>
          </div>

          {semesterAchievements.length === 0 ? (
            <div className="scrapbook-card rounded-md p-6 text-sm text-[#5a554a] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Award className="w-5 h-5 text-[#b57c2e] shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-[#1c1b18]">
                    No projects or milestones recorded for {chapter.code} yet.
                  </p>
                  <p className="text-xs text-[#7b7466] mt-0.5">
                    Add semester projects, competitions, internships, or team milestones.
                  </p>
                </div>
              </div>
              <Link
                href={`/contribute?type=achievement&semester=${chapter.semester_number}`}
                className="px-3.5 py-2 rounded-md border border-[#c5b79f] bg-[#faf7f0] text-xs font-medium text-[#1c1b18] hover:bg-[#ede6d6] shrink-0"
              >
                Add Achievement
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {semesterAchievements.map((ach) => (
                <div key={ach.id} className="scrapbook-card rounded-md p-6">
                  <span className="font-typewriter text-[11px] uppercase tracking-wider text-[#b57c2e]">
                    {ACHIEVEMENT_CATEGORIES[ach.category]}
                  </span>
                  <h3 className="font-editorial text-xl font-semibold text-[#1c1b18] mt-1">
                    {ach.title}
                  </h3>
                  <p className="text-sm text-[#5a554a] mt-2">{ach.description}</p>
                  <p className="font-typewriter text-xs text-[#7b7466] mt-3">
                    Contributors: {ach.participants_display}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Semester Vibe Machine */}
        <section>
          <Suspense fallback={<PageSkeleton rows={2} />}>
            <VibeMachineContainer
              semesterNumber={chapter.semester_number}
              semesterTitle={chapter.title}
            />
          </Suspense>
        </section>

        {/* Bottom Chapter Switcher */}
        <nav
          aria-label="Chapter pagination"
          className="pt-8 border-t border-[#ddd3c0] flex items-center justify-between gap-4"
        >
          {prevSem ? (
            <Link
              href={`/chapters/${prevSem}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[#c5b79f] bg-[#fffdf8] text-sm font-medium text-[#1c1b18] hover:bg-[#ede6d6]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous: Semester {prevSem}</span>
            </Link>
          ) : (
            <div />
          )}

          {nextSem ? (
            <Link
              href={`/chapters/${nextSem}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#1c1b18] text-[#faf7f0] text-sm font-medium hover:bg-[#a94432]"
            >
              <span>Next: Semester {nextSem}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <Link
              href="/rewind"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#a94432] text-[#faf7f0] text-sm font-medium hover:bg-[#8e3627]"
            >
              <span>Watch Four-Year Rewind</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </nav>
      </div>
    </div>
  );
}

export default function ChapterDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton rows={3} />}>
      <ChapterDetailContent params={params} />
    </Suspense>
  );
}
