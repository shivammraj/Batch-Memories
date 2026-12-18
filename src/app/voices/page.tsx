import { Suspense } from "react";
import type { Metadata } from "next";
import { getApprovedAudioMemories, getChapters } from "@/lib/archive-service";
import { getAuthenticatedContext } from "@/lib/auth";
import { BIST_INSTITUTION } from "@/lib/bist-defaults";
import { SectionHeader } from "@/components/ui/EditorialPrimitives";
import { AudioVoicesClient } from "@/components/voices/AudioVoicesClient";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

export const metadata: Metadata = {
  title: "Voices of Our Batch",
  description:
    "Real audio memories recorded with consent by BIST Bhopal students.",
};

async function VoicesContent() {
  const [audioMemories, chapters, authCtx] = await Promise.all([
    getApprovedAudioMemories(),
    getChapters(),
    getAuthenticatedContext(),
  ]);

  return (
    <div className="archival-grain min-h-screen py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <SectionHeader
          eyebrow={`${BIST_INSTITUTION.shortName} • Audio Archive`}
          title="Voices of Our Batch"
          description="Actual recordings from batchmates — favourite classroom memories, funny incidents, messages to friends, and what we will miss most. All recordings require speaker consent and moderation."
        />

        <AudioVoicesClient
          audioMemories={audioMemories}
          chapters={chapters}
          isAuthenticated={Boolean(authCtx)}
        />
      </div>
    </div>
  );
}

export default function VoicesPage() {
  return (
    <Suspense fallback={<PageSkeleton rows={3} />}>
      <VoicesContent />
    </Suspense>
  );
}
