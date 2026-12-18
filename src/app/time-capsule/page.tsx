import { Suspense } from "react";
import type { Metadata } from "next";
import { getTimeCapsuleState } from "@/lib/archive-service";
import { getServerBatchPass } from "@/lib/batch-pass";
import { BIST_INSTITUTION } from "@/lib/bist-defaults";
import { SectionHeader } from "@/components/ui/EditorialPrimitives";
import { TimeCapsuleClient } from "@/components/time-capsule/TimeCapsuleClient";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

export const metadata: Metadata = {
  title: "The Time Capsule",
  description:
    "Seal personal letters to your future self, friends, or the entire BIST Bhopal batch — locked at the database level until unlock day.",
};

async function TimeCapsuleContent() {
  const [capsuleState, batchPass] = await Promise.all([
    getTimeCapsuleState(),
    getServerBatchPass(),
  ]);

  return (
    <div className="archival-grain min-h-screen py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <SectionHeader
          eyebrow={`${BIST_INSTITUTION.shortName} • Sealed Archive`}
          title="The Time Capsule"
          description="Letters addressed to future selves, friends, and the whole batch. Sealed letters remain strictly unreadable via API and database policies until the configured unlock date."
        />

        <TimeCapsuleClient
          unlockAt={capsuleState.unlockAt}
          isUnlocked={capsuleState.isUnlocked}
          initialLetters={capsuleState.letters}
          defaultSenderName={batchPass?.fullName}
          defaultSemester={batchPass?.semesterNumber}
        />
      </div>
    </div>
  );
}

export default function TimeCapsulePage() {
  return (
    <Suspense fallback={<PageSkeleton rows={3} />}>
      <TimeCapsuleContent />
    </Suspense>
  );
}
