import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ShieldAlert } from "lucide-react";
import { requireAdminOrModerator } from "@/lib/auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import {
  getAdminSettings,
  getApprovedMemories,
  getCampusHotspots,
  getChapters,
} from "@/lib/archive-service";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { PageSkeleton } from "@/components/ui/PageSkeleton";
import { ModerationReportItem, PendingSubmissionItem } from "@/types/domain";

export const metadata: Metadata = {
  title: "Admin Moderation Dashboard",
  description: "Protected moderation and batch administration for Once Upon Our Batch.",
};

async function AdminContent() {
  const adminCtx = await requireAdminOrModerator();
  if (!adminCtx) {
    return (
      <div className="archival-grain min-h-screen py-16 px-4">
        <div className="scrapbook-card rounded-lg p-8 max-w-lg mx-auto text-center space-y-4">
          <div className="w-11 h-11 rounded-full bg-[#f5e6e2] text-[#a94432] flex items-center justify-center mx-auto">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <h1 className="font-editorial text-2xl font-semibold text-[#1c1b18]">
            Administrator or Moderator Access Required
          </h1>
          <p className="text-sm text-[#5a554a]">
            Permissions are enforced on the server and in Supabase Row Level Security.
            Sign in with an account holding the <code>admin</code> or{" "}
            <code>moderator</code> role in <code>public.profiles</code>.
          </p>
          <Link
            href="/login?next=/admin"
            className="inline-block px-5 py-2.5 rounded-md bg-[#1c1b18] text-[#faf7f0] text-xs font-medium"
          >
            Go to Student Login
          </Link>
        </div>
      </div>
    );
  }

  const adminClient = createAdminSupabaseClient();
  const [chapters, hotspots, publishedMemories, settings] = await Promise.all([
    getChapters(),
    getCampusHotspots(),
    getApprovedMemories({ limit: 50 }),
    getAdminSettings(),
  ]);

  let pendingSubmissions: PendingSubmissionItem[] = [];
  let reports: ModerationReportItem[] = [];
  let moderationLogs: Array<{
    id: string;
    action: string;
    target_type: string;
    notes: string | null;
    created_at: string;
  }> = [];

  if (adminClient) {
    const [{ data: subRows }, { data: repRows }, { data: logRows }] =
      await Promise.all([
        adminClient
          .from("submissions")
          .select("*")
          .eq("status", "pending")
          .order("created_at", { ascending: true }),
        adminClient
          .from("reports")
          .select("id, target_type, target_id, reason, details, status, created_at")
          .eq("status", "open")
          .order("created_at", { ascending: true }),
        adminClient
          .from("moderation_logs")
          .select("id, action, target_type, notes, created_at")
          .order("created_at", { ascending: false })
          .limit(40),
      ]);

    reports = (repRows as ModerationReportItem[]) ?? [];
    moderationLogs = logRows ?? [];

    pendingSubmissions = await Promise.all(
      (subRows ?? []).map(async (row: Record<string, unknown>) => {
        let signedPreviewUrl: string | null = null;
        if (typeof row.storage_path === "string" && row.storage_path) {
          if (row.storage_path.startsWith("local/")) {
            signedPreviewUrl = `/uploads/pending/${row.storage_path.slice(
              "local/".length
            )}`;
          } else {
            const { data: signed } = await adminClient.storage
              .from("pending-uploads")
              .createSignedUrl(row.storage_path, 3600);
            signedPreviewUrl = signed?.signedUrl ?? null;
          }
        }
        return {
          id: String(row.id),
          submission_type: row.submission_type as PendingSubmissionItem["submission_type"],
          title: String(row.title),
          category: String(row.category),
          semester_number:
            typeof row.semester_number === "number" ? row.semester_number : null,
          author_name: row.display_author_name
            ? String(row.display_author_name)
            : null,
          is_anonymous: Boolean(row.is_anonymous),
          has_identifiable_faces: Boolean(row.has_identifiable_faces),
          face_consent_confirmed: Boolean(row.face_consent_confirmed),
          storage_path: row.storage_path ? String(row.storage_path) : null,
          signed_preview_url: signedPreviewUrl,
          payload: (row.payload as Record<string, unknown>) ?? {},
          status: row.status as PendingSubmissionItem["status"],
          created_at: String(row.created_at),
        };
      })
    );
  }

  return (
    <div className="archival-grain min-h-screen">
      <AdminDashboardClient
        role={adminCtx.role}
        pendingSubmissions={pendingSubmissions}
        reports={reports}
        chapters={chapters}
        hotspots={hotspots}
        publishedMemories={publishedMemories}
        settings={settings}
        moderationLogs={moderationLogs}
      />
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<PageSkeleton rows={3} />}>
      <AdminContent />
    </Suspense>
  );
}
