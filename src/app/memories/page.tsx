import { Suspense } from "react";
import type { Metadata } from "next";
import { getApprovedMemories, getChapters } from "@/lib/archive-service";
import { getServerBatchPass } from "@/lib/batch-pass";
import { BIST_INSTITUTION, MEMORY_CATEGORY_META } from "@/lib/bist-defaults";
import { SectionHeader } from "@/components/ui/EditorialPrimitives";
import { MemoriesArchiveClient } from "@/components/memories/MemoriesArchiveClient";
import { PageSkeleton } from "@/components/ui/PageSkeleton";
import { MemoryCategory } from "@/types/domain";

export const metadata: Metadata = {
  title: "Memory Archive",
  description:
    "Browse moderated student photographs, stories, canteen chronicles, faculty memories, and Then vs Now comparisons from BIST Bhopal.",
};

async function MemoriesContent({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; semester?: string }>;
}) {
  const [params, memories, chapters, batchPass] = await Promise.all([
    searchParams,
    getApprovedMemories(),
    getChapters(),
    getServerBatchPass(),
  ]);

  const initialCategory =
    params.category && params.category in MEMORY_CATEGORY_META
      ? (params.category as MemoryCategory)
      : "all";

  const parsedSem = params.semester ? Number.parseInt(params.semester, 10) : NaN;
  const initialSemester =
    params.semester === "all"
      ? "all"
      : Number.isFinite(parsedSem) && parsedSem >= 1 && parsedSem <= 8
      ? parsedSem
      : batchPass && initialCategory === "all"
      ? batchPass.semesterNumber
      : "all";

  return (
    <div className="archival-grain min-h-screen py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <SectionHeader
          eyebrow={`${BIST_INSTITUTION.shortName} • Moderated Batch Archive`}
          title="The Memory Archive"
          description="Photographs, canteen stories, backbench moments, attendance diaries, faculty memories, practicals, anonymous wall notes, and Then vs Now comparisons — submitted by students and verified by moderators."
        />

        <MemoriesArchiveClient
          memories={memories}
          chapters={chapters}
          initialCategory={initialCategory}
          initialSemester={initialSemester}
        />
      </div>
    </div>
  );
}

export default function MemoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; semester?: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton rows={4} />}>
      <MemoriesContent searchParams={searchParams} />
    </Suspense>
  );
}
