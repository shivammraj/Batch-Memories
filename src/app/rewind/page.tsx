import { Suspense } from "react";
import type { Metadata } from "next";
import {
  getAdminSettings,
  getApprovedAudioMemories,
  getApprovedMemories,
  getChapters,
} from "@/lib/archive-service";
import { RewindExperienceClient } from "@/components/rewind/RewindExperienceClient";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

export const metadata: Metadata = {
  title: "Four-Year Rewind",
  description:
    "A documentary journey through eight semesters at Bansal Institute of Science & Technology (BIST), Bhopal.",
};

async function RewindContent({
  searchParams,
}: {
  searchParams: Promise<{ to?: string }>;
}) {
  const [{ to }, chapters, memories, audioMemories, settings] =
    await Promise.all([
      searchParams,
      getChapters(),
      getApprovedMemories(),
      getApprovedAudioMemories(),
      getAdminSettings(),
    ]);

  const parsedTo = to ? Number.parseInt(to, 10) : undefined;
  const initialSemester =
    parsedTo && Number.isFinite(parsedTo) && parsedTo >= 1 && parsedTo <= 8
      ? parsedTo
      : undefined;

  return (
    <RewindExperienceClient
      chapters={chapters}
      memories={memories}
      audioMemories={audioMemories}
      settings={settings}
      initialSemester={initialSemester}
    />
  );
}

export default function RewindPage({
  searchParams,
}: {
  searchParams: Promise<{ to?: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton rows={3} />}>
      <RewindContent searchParams={searchParams} />
    </Suspense>
  );
}
