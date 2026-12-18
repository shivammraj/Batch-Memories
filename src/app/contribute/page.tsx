import { Suspense } from "react";
import type { Metadata } from "next";
import { getServerBatchPass } from "@/lib/batch-pass";
import { getCampusHotspots, getChapters } from "@/lib/archive-service";
import { ContributeClient } from "@/components/contribute/ContributeClient";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

export const metadata: Metadata = {
  title: "Submit a Memory",
  description:
    "Submit photographs, videos, stories, voice notes, Then vs Now comparisons, achievements, or your Batchmate Card without needing to sign in.",
};

async function ContributeContent({
  searchParams,
}: {
  searchParams: Promise<{
    type?: string;
    semester?: string;
    category?: string;
    location?: string;
  }>;
}) {
  const [params, batchPass, chapters, hotspots] = await Promise.all([
    searchParams,
    getServerBatchPass(),
    getChapters(),
    getCampusHotspots(),
  ]);

  const parsedSem = params.semester
    ? Number.parseInt(params.semester, 10)
    : batchPass?.semesterNumber ?? 1;

  const initialType =
    params.type === "audio" ||
    params.type === "achievement" ||
    params.type === "then_vs_now" ||
    params.type === "student_card"
      ? params.type
      : "memory";

  return (
    <div className="archival-grain min-h-screen py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
      <ContributeClient
        initialBatchPass={batchPass}
        chapters={chapters}
        hotspots={hotspots}
        initialType={initialType}
        initialSemester={parsedSem}
        initialCategory={params.category}
        initialLocationId={params.location}
      />
    </div>
  );
}

export default function ContributePage({
  searchParams,
}: {
  searchParams: Promise<{
    type?: string;
    semester?: string;
    category?: string;
    location?: string;
  }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton rows={2} />}>
      <ContributeContent searchParams={searchParams} />
    </Suspense>
  );
}
