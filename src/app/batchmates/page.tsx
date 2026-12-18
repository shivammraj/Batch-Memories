import { Suspense } from "react";
import type { Metadata } from "next";
import { getApprovedStudentCards } from "@/lib/archive-service";
import { getServerBatchPass } from "@/lib/batch-pass";
import { BIST_INSTITUTION } from "@/lib/bist-defaults";
import { SectionHeader } from "@/components/ui/EditorialPrimitives";
import { BatchPassWidget } from "@/components/batch/BatchPassWidget";
import { BatchmatesClient } from "@/components/batch/BatchmatesClient";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

export const metadata: Metadata = {
  title: "Batchmates & Student Profiles",
  description:
    "Set your Year, Semester, and Batch to personalise BIST Bhopal's archive, and add your own student card.",
};

async function BatchmatesContent() {
  const [cards, batchPass] = await Promise.all([
    getApprovedStudentCards(),
    getServerBatchPass(),
  ]);

  return (
    <div className="archival-grain min-h-screen py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <SectionHeader
          eyebrow={`${BIST_INSTITUTION.shortName} • Every Student, Every Batch`}
          title="Batchmates & Your Student Pass"
          description="No account login needed. Set your Year, Semester, Branch, and Batch to tailor the archive to you, and publish a card about yourself for your friends and seniors to remember."
        />

        <BatchPassWidget initialPass={batchPass} />
        <BatchmatesClient cards={cards} batchPass={batchPass} />
      </div>
    </div>
  );
}

export default function BatchmatesPage() {
  return (
    <Suspense fallback={<PageSkeleton rows={3} />}>
      <BatchmatesContent />
    </Suspense>
  );
}
