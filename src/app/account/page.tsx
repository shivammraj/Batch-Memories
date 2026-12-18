import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { PlusCircle } from "lucide-react";
import { getAuthenticatedContext } from "@/lib/auth";
import { getServerBatchPass, getVisitorTokenHash } from "@/lib/batch-pass";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { SectionHeader } from "@/components/ui/EditorialPrimitives";
import { BatchPassWidget } from "@/components/batch/BatchPassWidget";
import { PageSkeleton } from "@/components/ui/PageSkeleton";
import { formatDateShort } from "@/lib/utils";

export const metadata: Metadata = {
  title: "My Batch Pass & Contributions",
  description: "Manage your Year, Semester, Batch, and track your submitted contributions.",
};

async function AccountContent() {
  const [authCtx, batchPass, visitorHash] = await Promise.all([
    getAuthenticatedContext(),
    getServerBatchPass(),
    getVisitorTokenHash(),
  ]);

  const adminClient = createAdminSupabaseClient();
  let mySubs: Array<{
    id: string;
    submission_type: string;
    semester_number: number | null;
    category: string;
    title: string;
    status: string;
    created_at: string;
  }> = [];

  if (adminClient && (authCtx?.userId || visitorHash)) {
    const query = adminClient
      .from("submissions")
      .select("id, submission_type, semester_number, category, title, status, created_at")
      .order("created_at", { ascending: false });

    const { data } = authCtx?.userId
      ? await query.eq("submitted_by", authCtx.userId)
      : await query.eq("visitor_token_hash", visitorHash!);

    mySubs = data ?? [];
  }

  return (
    <div className="archival-grain min-h-screen py-10 sm:py-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <SectionHeader
          eyebrow="No Login Required • Personal Batch Archive"
          title="My Batch Pass & Contributions"
          description="Set your Year, Semester, Branch, and Batch details, and track contributions submitted from this browser."
          action={
            <Link
              href="/contribute"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#b5412f] text-[#f3ebdd] text-xs font-medium"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>New Submission</span>
            </Link>
          }
        />

        <BatchPassWidget initialPass={batchPass} />

        {mySubs.length === 0 ? (
          <div className="scrapbook-card rounded-lg p-8 text-center text-sm text-[#5c554a]">
            No contributions submitted from this browser yet.
          </div>
        ) : (
          <div className="space-y-3">
            {mySubs.map((sub) => (
              <div
                key={sub.id}
                className="scrapbook-card rounded-md p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 font-typewriter text-[11px] text-[#766d60]">
                    <span className="uppercase">{sub.submission_type}</span>
                    {sub.semester_number ? <span>• Sem {sub.semester_number}</span> : null}
                    <span>• {sub.category}</span>
                    <span>• {formatDateShort(sub.created_at)}</span>
                  </div>
                  <p className="font-editorial text-lg font-semibold text-[#23201b] mt-1">
                    {sub.title}
                  </p>
                </div>

                <span className="archive-stamp text-[#23201b] shrink-0">
                  {sub.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<PageSkeleton rows={2} />}>
      <AccountContent />
    </Suspense>
  );
}
