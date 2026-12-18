import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  ExternalLink,
  GraduationCap,
  Calendar,
  PlusCircle,
  Camera,
  Users,
  BookOpen,
} from "lucide-react";
import { getApprovedMemories } from "@/lib/archive-service";
import { BIST_INSTITUTION, BIST_OFFICIAL_EVENTS } from "@/lib/bist-defaults";
import { EmptyArchiveNotice, SectionHeader } from "@/components/ui/EditorialPrimitives";
import { PageSkeleton } from "@/components/ui/PageSkeleton";
import { formatDateShort } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Seniors, Alumni & Inside BIST",
  description:
    "Stories from BIST Bhopal seniors, Alumni Meet connections, club handovers, and verified campus traditions from Deeksharambh and Zest to Bansalotsav and Placement Day.",
};

async function SeniorsContent() {
  const seniorMemories = await getApprovedMemories({
    category: "seniors-alumni",
  });

  return (
    <div className="archival-grain min-h-screen py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <SectionHeader
          eyebrow={`${BIST_INSTITUTION.shortName} • Seniors, Alumni & Campus Life`}
          title="Seniors, Alumni & Inside BIST Traditions"
          description="Every batch arrives as juniors and leaves as seniors. Here we preserve senior advice, club handovers, Alumni Meet memories, and the real annual traditions that shaped life inside BIST."
          action={
            <div className="flex flex-wrap gap-2">
              <Link
                href="/contribute?category=seniors-alumni"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-[#b5412f] text-[#f3ebdd] text-xs font-medium hover:bg-[#963324]"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Add Senior Story / Advice</span>
              </Link>
            </div>
          }
        />

        {/* Official BIST Links (Photo Gallery & Alumni Portal) */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="scrapbook-card rounded-lg p-6 sm:p-8 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <span className="font-typewriter text-[11px] uppercase tracking-wider text-[#b5412f]">
                Official Institute Archive
              </span>
              <h2 className="font-editorial text-2xl font-semibold text-[#23201b]">
                BIST Photo Gallery (Events &amp; Campus Moments)
              </h2>
              <p className="text-sm text-[#5c554a] leading-relaxed">
                Official photo albums hosted by BIST Bhopal covering BIST
                Timelapse, Placement Day, Bansalotsav, Deeksharambh Orientation,
                Zest Freshers&rsquo;, Investiture Ceremony, Garba Mahotsav, BGI
                Hackathon, IEEE, and Alumni Meets.
              </p>
            </div>
            <div>
              <a
                href={BIST_INSTITUTION.officialPhotoGalleryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#23201b] text-[#f3ebdd] text-xs font-medium hover:bg-[#b5412f] transition-colors"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Open Official BIST Photo Gallery</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          <div className="scrapbook-card rounded-lg p-6 sm:p-8 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <span className="font-typewriter text-[11px] uppercase tracking-wider text-[#4e6b4a]">
                Official Alumni Network
              </span>
              <h2 className="font-editorial text-2xl font-semibold text-[#23201b]">
                BIST Alumni Association (BGI Alumento)
              </h2>
              <p className="text-sm text-[#5c554a] leading-relaxed">
                Official graduate portal for BIST seniors and alumni — connect
                with passed-out batches, Alumni Meet (2023, 2024, 2025) updates,
                and verified graduate directories.
              </p>
            </div>
            <div>
              <a
                href={BIST_INSTITUTION.alumniPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[#4e6b4a] bg-[#e9dfcb]/60 text-[#23201b] text-xs font-medium hover:bg-[#4e6b4a] hover:text-[#f3ebdd] transition-colors"
              >
                <GraduationCap className="w-4 h-4" />
                <span>Visit BIST Alumni Portal (bistalumni.in)</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </section>

        {/* Senior Stories & Advice Submissions */}
        <section className="space-y-6">
          <div className="flex items-center justify-between border-b border-[#d9ceba] pb-3">
            <div>
              <p className="font-typewriter text-[11px] uppercase tracking-wider text-[#b5412f]">
                Passed Down From Senior Batches
              </p>
              <h2 className="font-editorial text-2xl font-semibold text-[#23201b]">
                Senior Stories, Club Handovers &amp; Advice
              </h2>
            </div>
            <span className="font-typewriter text-xs text-[#766d60]">
              {seniorMemories.length} entries
            </span>
          </div>

          {seniorMemories.length === 0 ? (
            <EmptyArchiveNotice
              title="No senior or alumni stories archived yet"
              message="Invite your seniors (or write as a graduating senior) to share club handover stories, Zest & Bansalotsav memories, Alumni Meet reflections, and honest advice for juniors."
              category="seniors-alumni"
              ctaLabel="Write a Senior / Alumni Note"
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {seniorMemories.map((mem) => {
                const firstPhoto = mem.media.find(
                  (item) => item.media_type === "photo" && item.public_url
                );
                return (
                  <Link
                    key={mem.id}
                    href={`/memories/${mem.id}`}
                    className="scrapbook-card rounded-md overflow-hidden flex flex-col justify-between group"
                  >
                    <div>
                      {firstPhoto ? (
                        <div className="aspect-[16/10] w-full overflow-hidden bg-[#e9dfcb]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={firstPhoto.public_url!}
                            alt={firstPhoto.alt_text || mem.title}
                            className="w-full h-full object-cover film-grade"
                          />
                        </div>
                      ) : null}
                      <div className="p-5 space-y-2">
                        <span className="font-typewriter text-[11px] text-[#b5412f]">
                          Sem {mem.semester_number} • Seniors &amp; Alumni
                        </span>
                        <h3 className="font-editorial text-xl font-semibold text-[#23201b] group-hover:text-[#b5412f]">
                          {mem.title}
                        </h3>
                        <p className="text-sm text-[#5c554a] line-clamp-3 leading-relaxed">
                          {mem.story}
                        </p>
                      </div>
                    </div>
                    <div className="px-5 py-3 border-t border-[#e9dfcb] flex items-center justify-between text-[11px] font-typewriter text-[#766d60]">
                      <span>
                        {mem.is_anonymous
                          ? "Anonymous Senior"
                          : mem.display_author_name || "Batch Senior"}
                      </span>
                      <span>{formatDateShort(mem.created_at)}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Verified Annual BIST Events & Traditions Calendar */}
        <section className="space-y-6">
          <div className="border-b border-[#d9ceba] pb-3">
            <p className="font-typewriter text-[11px] uppercase tracking-wider text-[#4a6a8a]">
              Verified From bistbpl.in/photo-gallery
            </p>
            <h2 className="font-editorial text-2xl font-semibold text-[#23201b]">
              Inside BIST: Recurring Campus Events &amp; Traditions
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {BIST_OFFICIAL_EVENTS.map((evt) => (
              <article
                key={evt.id}
                className="scrapbook-card rounded-md p-5 flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 font-typewriter text-[11px] text-[#766d60]">
                    <span className="px-2 py-0.5 rounded bg-[#e9dfcb] text-[#23201b]">
                      {evt.category}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {evt.yearsObserved}
                    </span>
                  </div>
                  <h3 className="font-editorial text-xl font-semibold text-[#23201b] mt-2.5">
                    {evt.title}
                  </h3>
                  <p className="text-sm text-[#5c554a] mt-1.5 leading-relaxed">
                    {evt.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#e9dfcb] flex items-center justify-between text-xs font-typewriter">
                  <span className="text-[#766d60]">
                    Sem {evt.semesters.join(", ")}
                  </span>
                  <Link
                    href={`/contribute?semester=${evt.semesters[0]}`}
                    className="text-[#b5412f] hover:underline inline-flex items-center gap-1"
                  >
                    <BookOpen className="w-3 h-3" />
                    <span>Add your memory →</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Quick prompts for seniors & juniors */}
        <section className="notebook-rules rounded-md p-6 sm:p-8 border border-[#d9ceba]">
          <div className="flex items-start gap-3">
            <Users className="w-5 h-5 text-[#b5412f] shrink-0 mt-1" />
            <div className="space-y-2">
              <h2 className="font-editorial text-2xl font-semibold text-[#23201b]">
                Questions to Ask or Answer Here
              </h2>
              <ul className="list-disc pl-5 text-sm text-[#5c554a] space-y-1">
                <li>What was your first Zest freshers&rsquo; or Deeksharambh memory with seniors?</li>
                <li>Which BIST club or Bansalotsav committee did seniors hand over to you?</li>
                <li>What one honest piece of survival advice would you leave for incoming 1st-years?</li>
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function SeniorsPage() {
  return (
    <Suspense fallback={<PageSkeleton rows={3} />}>
      <SeniorsContent />
    </Suspense>
  );
}
