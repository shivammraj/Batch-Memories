import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Calendar, MapPin, Tag } from "lucide-react";
import {
  getApprovedMemories,
  getApprovedMemoryById,
} from "@/lib/archive-service";
import { getAuthenticatedContext } from "@/lib/auth";
import { MEMORY_CATEGORY_META } from "@/lib/bist-defaults";
import { formatDateShort } from "@/lib/utils";
import { ThenVsNowSlider } from "@/components/memories/ThenVsNowSlider";
import { ReportButton } from "@/components/memories/ReportButton";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

async function MemoryDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [memory, allMemories, authCtx] = await Promise.all([
    getApprovedMemoryById(id),
    getApprovedMemories(),
    getAuthenticatedContext(),
  ]);

  if (!memory) {
    notFound();
  }

  const currentIdx = allMemories.findIndex((m) => m.id === memory.id);
  const prevMemory = currentIdx > 0 ? allMemories[currentIdx - 1] : null;
  const nextMemory =
    currentIdx >= 0 && currentIdx < allMemories.length - 1
      ? allMemories[currentIdx + 1]
      : null;

  const catMeta = MEMORY_CATEGORY_META[memory.category];
  const thenMedia = memory.media.find((m) => m.then_or_now === "then");
  const nowMedia = memory.media.find((m) => m.then_or_now === "now");
  const regularPhotos = memory.media.filter(
    (m) => m.media_type === "photo" && !m.then_or_now
  );
  const videos = memory.media.filter((m) => m.media_type === "video");

  return (
    <div className="archival-grain min-h-screen py-10 sm:py-14">
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/memories"
            className="inline-flex items-center gap-1.5 text-xs font-typewriter text-[#5a554a] hover:text-[#1c1b18]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Memory Archive</span>
          </Link>

          <Link
            href={`/chapters/${memory.semester_number}`}
            className="font-typewriter text-xs text-[#a94432] hover:underline"
          >
            Semester {memory.semester_number} Chapter →
          </Link>
        </div>

        <header className="scrapbook-card rounded-lg p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center gap-2 font-typewriter text-xs">
            <span className="px-2.5 py-0.5 rounded bg-[#1c1b18] text-[#faf7f0]">
              Sem {memory.semester_number}
            </span>
            <span className="px-2.5 py-0.5 rounded bg-[#ede6d6] text-[#a94432]">
              {catMeta?.label ?? memory.category}
            </span>
          </div>

          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1c1b18]">
            {memory.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-xs font-typewriter text-[#7b7466]">
            <span>
              By{" "}
              {memory.is_anonymous
                ? "Anonymous Batchmate"
                : memory.display_author_name || "Batch Contributor"}
            </span>
            {memory.event_date ? (
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {formatDateShort(memory.event_date)}
              </span>
            ) : null}
            {memory.location_name ? (
              <Link
                href="/campus"
                className="inline-flex items-center gap-1 text-[#a94432] hover:underline"
              >
                <MapPin className="w-3.5 h-3.5" />
                {memory.location_name}
              </Link>
            ) : null}
          </div>
        </header>

        {/* Then vs Now Slider if present */}
        {thenMedia?.public_url && nowMedia?.public_url ? (
          <ThenVsNowSlider
            thenUrl={thenMedia.public_url}
            nowUrl={nowMedia.public_url}
            thenLabel={thenMedia.semester_label || "Then"}
            nowLabel={nowMedia.semester_label || "Now"}
            altTitle={memory.title}
          />
        ) : null}

        {/* Photographs */}
        {regularPhotos.length > 0 && (
          <div className="space-y-6">
            {regularPhotos.map((photo) =>
              photo.public_url ? (
                <figure key={photo.id} className="photo-frame rounded-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.public_url}
                    alt={photo.caption || memory.title}
                    className="w-full max-h-[560px] object-contain bg-[#ede6d6]"
                  />
                  {photo.caption ? (
                    <figcaption className="pt-2.5 font-handwritten text-xl text-[#1c1b18]">
                      {photo.caption}
                    </figcaption>
                  ) : null}
                </figure>
              ) : null
            )}
          </div>
        )}

        {/* Videos */}
        {videos.length > 0 && (
          <div className="space-y-6">
            {videos.map((vid) =>
              vid.public_url ? (
                <div key={vid.id} className="photo-frame rounded-sm">
                  <video
                    controls
                    preload="metadata"
                    src={vid.public_url}
                    className="w-full max-h-[520px] bg-[#151412]"
                  />
                </div>
              ) : null
            )}
          </div>
        )}

        {/* Story */}
        <section
          className={
            memory.category === "moments-nobody-captured"
              ? "notebook-rules rounded-md p-6 sm:p-8 border border-[#ddd3c0]"
              : "scrapbook-card rounded-lg p-6 sm:p-8"
          }
        >
          <p
            className={
              memory.category === "moments-nobody-captured"
                ? "font-handwritten text-2xl sm:text-3xl text-[#1c1b18] whitespace-pre-wrap"
                : "text-base text-[#1c1b18] leading-relaxed whitespace-pre-wrap"
            }
          >
            {memory.story}
          </p>

          {memory.tags.length > 0 && (
            <div className="mt-6 pt-4 border-t border-[#ede6d6] flex flex-wrap items-center gap-2">
              <Tag className="w-3.5 h-3.5 text-[#7b7466]" />
              {memory.tags.map((t) => (
                <span
                  key={t}
                  className="px-2 py-0.5 rounded bg-[#ede6d6] font-typewriter text-[11px] text-[#5a554a]"
                >
                  #{t}
                </span>
              ))}
            </div>
          )}
        </section>

        {/* Prev / Next Memory Navigation */}
        {(prevMemory || nextMemory) && (
          <nav
            aria-label="Memory navigation"
            className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#d9ceba]"
          >
            {prevMemory ? (
              <Link
                href={`/memories/${prevMemory.id}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[#c0b199] bg-[#fffdf8] text-xs font-medium text-[#23201b] hover:bg-[#e9dfcb]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous: {prevMemory.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {nextMemory ? (
              <Link
                href={`/memories/${nextMemory.id}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[#c0b199] bg-[#fffdf8] text-xs font-medium text-[#23201b] hover:bg-[#e9dfcb]"
              >
                <span>Next: {nextMemory.title}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : null}
          </nav>
        )}

        {/* Report Section */}
        <div className="pt-2">
          <ReportButton
            targetType="memory"
            targetId={memory.id}
            isAuthenticated={Boolean(authCtx)}
          />
        </div>
      </article>
    </div>
  );
}

export default function MemoryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton rows={2} />}>
      <MemoryDetailContent params={params} />
    </Suspense>
  );
}
