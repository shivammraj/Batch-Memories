import { Suspense } from "react";
import type { Metadata } from "next";
import { getApprovedAchievements } from "@/lib/archive-service";
import { getAuthenticatedContext } from "@/lib/auth";
import { BIST_INSTITUTION } from "@/lib/bist-defaults";
import { SectionHeader } from "@/components/ui/EditorialPrimitives";
import { AchievementsClient } from "@/components/achievements/AchievementsClient";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

export const metadata: Metadata = {
  title: "Batch Achievements",
  description:
    "Celebrating collective and individual milestones across BIST Bhopal — hackathons, projects, internships, certifications, and cultural moments without leaderboards.",
};

async function AchievementsContent() {
  const [achievements, authCtx] = await Promise.all([
    getApprovedAchievements(),
    getAuthenticatedContext(),
  ]);

  return (
    <div className="archival-grain min-h-screen py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <SectionHeader
          eyebrow={`${BIST_INSTITUTION.shortName} • Inclusive Batch Milestones`}
          title="Batch Achievements"
          description="Every hackathon, project build, internship, certification, cultural stage, and personal milestone belongs here — celebrated together without popularity rankings or leaderboards."
        />

        <AchievementsClient
          achievements={achievements}
          isAuthenticated={Boolean(authCtx)}
        />
      </div>
    </div>
  );
}

export default function AchievementsPage() {
  return (
    <Suspense fallback={<PageSkeleton rows={3} />}>
      <AchievementsContent />
    </Suspense>
  );
}
