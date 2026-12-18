"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  XCircle,
  Flag,
  BookOpen,
  MapPin,
  Settings,
  Shield,
  Trash2,
  History,
} from "lucide-react";
import {
  AdminSettings,
  CampusHotspot,
  MemoryRecord,
  ModerationReportItem,
  PendingSubmissionItem,
  SemesterChapter,
} from "@/types/domain";
import { cn, formatDateShort } from "@/lib/utils";

interface ModerationLogRow {
  id: string;
  action: string;
  target_type: string;
  notes: string | null;
  created_at: string;
}

export function AdminDashboardClient({
  role,
  pendingSubmissions: initialPending,
  reports: initialReports,
  chapters: initialChapters,
  hotspots: initialHotspots,
  publishedMemories: initialMemories,
  settings: initialSettings,
  moderationLogs,
}: {
  role: string;
  pendingSubmissions: PendingSubmissionItem[];
  reports: ModerationReportItem[];
  chapters: SemesterChapter[];
  hotspots: CampusHotspot[];
  publishedMemories: MemoryRecord[];
  settings: AdminSettings;
  moderationLogs: ModerationLogRow[];
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<
    "queue" | "published" | "reports" | "chapters" | "hotspots" | "settings" | "logs"
  >("queue");
  const [pending, setPending] = useState(initialPending);
  const [reports, setReports] = useState(initialReports);
  const [chapters, setChapters] = useState(initialChapters);
  const [memories, setMemories] = useState(initialMemories);
  const [settings, setSettings] = useState(initialSettings);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // New hotspot state
  const [newSpotName, setNewSpotName] = useState("");
  const [newSpotBuilding, setNewSpotBuilding] = useState("");
  const [newSpotCategory, setNewSpotCategory] = useState<CampusHotspot["category"]>("academic");
  const [newSpotDesc, setNewSpotDesc] = useState("");
  const [newSpotNode, setNewSpotNode] = useState("");

  async function moderateSubmission(id: string, action: "approve" | "reject") {
    setBusyId(id);
    setStatusMessage(null);
    try {
      const res = await fetch(`/api/admin/submissions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const json = await res.json();
      if (!res.ok) {
        setStatusMessage(json.error ?? "Moderation failed.");
        return;
      }
      setPending((prev) => prev.filter((item) => item.id !== id));
      setStatusMessage(
        action === "approve"
          ? "Approved and promoted to public archive."
          : "Submission rejected."
      );
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function resolveReport(id: string, action: "remove_content" | "dismiss") {
    setBusyId(id);
    setStatusMessage(null);
    try {
      const res = await fetch(`/api/admin/reports/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (res.ok) {
        setReports((prev) => prev.filter((r) => r.id !== id));
        setStatusMessage(
          action === "remove_content"
            ? "Reported content removed from public view."
            : "Report dismissed."
        );
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function saveChapter(ch: SemesterChapter) {
    setBusyId(ch.id);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/admin/chapters", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: ch.id,
          title: ch.title,
          subtitle: ch.subtitle,
          summary: ch.summary,
          academic_period: ch.academic_period,
        }),
      });
      if (res.ok) {
        setStatusMessage(`Saved ${ch.code}: ${ch.title}`);
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function addHotspot(e: React.FormEvent) {
    e.preventDefault();
    setBusyId("new-hotspot");
    try {
      const res = await fetch("/api/admin/hotspots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newSpotName,
          building_label: newSpotBuilding,
          category: newSpotCategory,
          description: newSpotDesc,
          model_node_name: newSpotNode || null,
          position_x: 0,
          position_y: 2,
          position_z: 0,
          camera_x: 8,
          camera_y: 6,
          camera_z: 14,
        }),
      });
      if (res.ok) {
        setNewSpotName("");
        setNewSpotBuilding("");
        setNewSpotDesc("");
        setNewSpotNode("");
        setStatusMessage("Added new campus hotspot.");
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    setBusyId("settings");
    setStatusMessage(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const json = await res.json();
      if (!res.ok) {
        setStatusMessage(json.error ?? "Failed to update settings.");
        return;
      }
      setStatusMessage("Batch & Time Capsule settings updated.");
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function removePublishedMemory(id: string) {
    setBusyId(id);
    const res = await fetch(`/api/admin/memories/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "removed" }),
    });
    if (res.ok) {
      setMemories((prev) => prev.filter((m) => m.id !== id));
      setStatusMessage("Memory removed from public archive.");
    }
    setBusyId(null);
  }

  const tabs = [
    { id: "queue" as const, label: `Pending (${pending.length})`, icon: Shield },
    { id: "reports" as const, label: `Reports (${reports.length})`, icon: Flag },
    { id: "published" as const, label: `Published (${memories.length})`, icon: CheckCircle2 },
    { id: "chapters" as const, label: "Chapters", icon: BookOpen },
    { id: "hotspots" as const, label: "Campus Hotspots", icon: MapPin },
    { id: "settings" as const, label: "Batch & Capsule", icon: Settings },
    { id: "logs" as const, label: "Audit Log", icon: History },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#ddd3c0]">
        <div>
          <p className="font-typewriter text-xs uppercase tracking-[0.15em] text-[#a94432]">
            Protected Moderation Desk • Role: {role}
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1c1b18] mt-1">
            Batch Archive Administration
          </h1>
        </div>
        {statusMessage && (
          <p className="text-xs font-medium px-3.5 py-2 rounded bg-[#e6eee9] text-[#2f4f3e]">
            {statusMessage}
          </p>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={cn(
                "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium border shrink-0 transition-colors",
                activeTab === t.id
                  ? "bg-[#1c1b18] text-[#faf7f0] border-[#1c1b18]"
                  : "bg-[#fffdf8] text-[#5a554a] border-[#ddd3c0] hover:text-[#1c1b18]"
              )}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. Pending Queue */}
      {activeTab === "queue" && (
        <div className="space-y-4">
          {pending.length === 0 ? (
            <div className="scrapbook-card rounded-lg p-8 text-center text-sm text-[#5a554a]">
              No pending student submissions waiting in the queue.
            </div>
          ) : (
            pending.map((item) => (
              <div key={item.id} className="scrapbook-card rounded-lg p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 font-typewriter text-[11px] text-[#7b7466]">
                      <span className="px-2 py-0.5 rounded bg-[#ede6d6] text-[#1c1b18] uppercase">
                        {item.submission_type}
                      </span>
                      <span>{item.category}</span>
                      {item.semester_number ? <span>• Sem {item.semester_number}</span> : null}
                      <span>• {formatDateShort(item.created_at)}</span>
                    </div>
                    <h2 className="font-editorial text-2xl font-semibold text-[#1c1b18] mt-1.5">
                      {item.title}
                    </h2>
                    <p className="text-xs text-[#5a554a] mt-0.5">
                      Attribution:{" "}
                      {item.is_anonymous
                        ? "Anonymous (identity stripped upon approval)"
                        : item.author_name || "Batch Member"}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => moderateSubmission(item.id, "approve")}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#2f4f3e] text-[#faf7f0] text-xs font-medium hover:opacity-90 disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => moderateSubmission(item.id, "reject")}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#a94432]/40 bg-[#f5e6e2] text-[#a94432] text-xs font-medium hover:bg-[#a94432] hover:text-[#faf7f0] disabled:opacity-50"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>

                <p className="text-sm text-[#1c1b18] bg-[#faf7f0] p-4 rounded border border-[#ede6d6] whitespace-pre-wrap">
                  {String(item.payload?.story ?? "")}
                </p>

                {item.has_identifiable_faces && (
                  <p className="text-xs font-typewriter text-[#2f4f3e]">
                    Face publication consent confirmed:{" "}
                    {item.face_consent_confirmed ? "YES" : "NO"}
                  </p>
                )}

                {item.signed_preview_url && (
                  <div className="max-w-md">
                    {item.submission_type === "audio" ? (
                      <audio controls src={item.signed_preview_url} className="w-full" />
                    ) : item.payload?.mediaType === "video" ? (
                      <video controls src={item.signed_preview_url} className="w-full rounded" />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.signed_preview_url}
                        alt={item.title}
                        className="rounded border border-[#ddd3c0] max-h-64 object-contain"
                      />
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* 2. Reports */}
      {activeTab === "reports" && (
        <div className="space-y-4">
          {reports.length === 0 ? (
            <div className="scrapbook-card rounded-lg p-8 text-center text-sm text-[#5a554a]">
              No open content reports.
            </div>
          ) : (
            reports.map((rep) => (
              <div key={rep.id} className="scrapbook-card rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="font-typewriter text-[11px] uppercase text-[#a94432]">
                    {rep.target_type} • {formatDateShort(rep.created_at)}
                  </span>
                  <p className="font-medium text-sm text-[#1c1b18] mt-1">{rep.reason}</p>
                  {rep.details ? (
                    <p className="text-xs text-[#5a554a] mt-1">{rep.details}</p>
                  ) : null}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={busyId === rep.id}
                    onClick={() => resolveReport(rep.id, "remove_content")}
                    className="px-3.5 py-2 rounded bg-[#a94432] text-[#faf7f0] text-xs font-medium"
                  >
                    Remove Content
                  </button>
                  <button
                    type="button"
                    disabled={busyId === rep.id}
                    onClick={() => resolveReport(rep.id, "dismiss")}
                    className="px-3.5 py-2 rounded border border-[#c5b79f] text-xs font-medium"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* 3. Published Memories */}
      {activeTab === "published" && (
        <div className="space-y-3">
          {memories.length === 0 ? (
            <div className="scrapbook-card rounded-lg p-8 text-center text-sm text-[#5a554a]">
              No published memories yet.
            </div>
          ) : (
            memories.map((mem) => (
              <div key={mem.id} className="scrapbook-card rounded-md p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="font-typewriter text-[11px] text-[#7b7466]">
                    Sem {mem.semester_number} • {mem.category}
                  </p>
                  <p className="font-editorial text-lg font-semibold text-[#1c1b18]">
                    {mem.title}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busyId === mem.id}
                  onClick={() => removePublishedMemory(mem.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#a94432]/40 text-xs text-[#a94432] hover:bg-[#f5e6e2]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* 4. Chapters Editor */}
      {activeTab === "chapters" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {chapters.map((ch) => (
            <div key={ch.id} className="scrapbook-card rounded-lg p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-typewriter text-xs font-semibold text-[#a94432]">
                  {ch.code} (Semester {ch.semester_number})
                </span>
                <button
                  type="button"
                  disabled={busyId === ch.id}
                  onClick={() => saveChapter(ch)}
                  className="px-3 py-1 rounded bg-[#1c1b18] text-[#faf7f0] text-xs font-medium hover:bg-[#a94432]"
                >
                  Save
                </button>
              </div>
              <input
                type="text"
                value={ch.title}
                onChange={(e) =>
                  setChapters((prev) =>
                    prev.map((item) =>
                      item.id === ch.id ? { ...item, title: e.target.value } : item
                    )
                  )
                }
                className="w-full px-3 py-2 rounded border border-[#c5b79f] bg-[#fffdf8] text-sm font-semibold"
              />
              <input
                type="text"
                value={ch.subtitle}
                onChange={(e) =>
                  setChapters((prev) =>
                    prev.map((item) =>
                      item.id === ch.id ? { ...item, subtitle: e.target.value } : item
                    )
                  )
                }
                className="w-full px-3 py-2 rounded border border-[#c5b79f] bg-[#fffdf8] text-xs"
              />
              <textarea
                rows={2}
                value={ch.summary}
                onChange={(e) =>
                  setChapters((prev) =>
                    prev.map((item) =>
                      item.id === ch.id ? { ...item, summary: e.target.value } : item
                    )
                  )
                }
                className="w-full px-3 py-2 rounded border border-[#c5b79f] bg-[#fffdf8] text-xs"
              />
            </div>
          ))}
        </div>
      )}

      {/* 5. Campus Hotspots */}
      {activeTab === "hotspots" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            {initialHotspots.map((spot) => (
              <div key={spot.id} className="scrapbook-card rounded-md p-4">
                <div className="flex items-center justify-between text-xs font-typewriter text-[#7b7466]">
                  <span>{spot.building_label}</span>
                  <span>Node: {spot.model_node_name ?? "Manual coordinates"}</span>
                </div>
                <p className="font-editorial text-lg font-semibold text-[#1c1b18] mt-1">
                  {spot.name}
                </p>
                <p className="text-xs text-[#5a554a] mt-1">{spot.description}</p>
              </div>
            ))}
          </div>

          <form
            onSubmit={addHotspot}
            className="lg:col-span-5 scrapbook-card rounded-lg p-5 space-y-3 h-fit"
          >
            <h2 className="font-editorial text-xl font-semibold text-[#1c1b18]">
              Add Campus Hotspot
            </h2>
            <input
              type="text"
              required
              placeholder="Hotspot Name (e.g., Robotics Lab)"
              value={newSpotName}
              onChange={(e) => setNewSpotName(e.target.value)}
              className="w-full px-3 py-2 rounded border border-[#c5b79f] bg-[#fffdf8] text-xs"
            />
            <input
              type="text"
              required
              placeholder="Building Label (e.g., Block B • 2nd Floor)"
              value={newSpotBuilding}
              onChange={(e) => setNewSpotBuilding(e.target.value)}
              className="w-full px-3 py-2 rounded border border-[#c5b79f] bg-[#fffdf8] text-xs"
            />
            <select
              value={newSpotCategory}
              onChange={(e) =>
                setNewSpotCategory(e.target.value as CampusHotspot["category"])
              }
              className="w-full px-3 py-2 rounded border border-[#c5b79f] bg-[#fffdf8] text-xs"
            >
              <option value="academic">Academic</option>
              <option value="lab">Lab</option>
              <option value="canteen">Canteen</option>
              <option value="common">Common Space</option>
              <option value="outdoor">Outdoor</option>
              <option value="admin">Admin</option>
            </select>
            <input
              type="text"
              placeholder="Optional GLB Node Name"
              value={newSpotNode}
              onChange={(e) => setNewSpotNode(e.target.value)}
              className="w-full px-3 py-2 rounded border border-[#c5b79f] bg-[#fffdf8] text-xs"
            />
            <textarea
              required
              rows={3}
              placeholder="Description"
              value={newSpotDesc}
              onChange={(e) => setNewSpotDesc(e.target.value)}
              className="w-full px-3 py-2 rounded border border-[#c5b79f] bg-[#fffdf8] text-xs"
            />
            <button
              type="submit"
              disabled={busyId === "new-hotspot"}
              className="w-full py-2 rounded bg-[#1c1b18] text-[#faf7f0] text-xs font-medium hover:bg-[#a94432]"
            >
              Add Hotspot
            </button>
          </form>
        </div>
      )}

      {/* 6. Batch, 3D Asset & Time Capsule Settings */}
      {activeTab === "settings" && (
        <form
          onSubmit={saveSettings}
          className="scrapbook-card rounded-lg p-6 max-w-2xl space-y-4"
        >
          <h2 className="font-editorial text-2xl font-semibold text-[#1c1b18]">
            Batch Configuration, 3D Campus Asset &amp; Time Capsule Lock
          </h2>
          <div>
            <label
              htmlFor="admin-active-semester"
              className="block text-xs font-medium text-[#1c1b18] mb-1"
            >
              Current Active Semester (1–8)
            </label>
            <select
              id="admin-active-semester"
              value={settings.current_active_semester ?? 3}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  current_active_semester: Number(e.target.value),
                })
              }
              className="w-full px-3 py-2 rounded border border-[#c5b79f] bg-[#fffdf8] text-sm"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                <option key={sem} value={sem}>
                  Semester {sem}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#1c1b18] mb-1">
              Time Capsule Unlock Timestamp (ISO / Local)
            </label>
            <input
              type="datetime-local"
              value={settings.time_capsule_unlock_at.slice(0, 16)}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  time_capsule_unlock_at: new Date(e.target.value).toISOString(),
                })
              }
              className="w-full px-3 py-2 rounded border border-[#c5b79f] bg-[#fffdf8] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1c1b18] mb-1">
              BIST Campus 3D GLB/glTF URL (Optional)
            </label>
            <input
              type="text"
              value={settings.campus_glb_url ?? ""}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  campus_glb_url: e.target.value || null,
                })
              }
              placeholder="/models/bist-campus.glb or Supabase storage URL"
              className="w-full px-3 py-2 rounded border border-[#c5b79f] bg-[#fffdf8] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1c1b18] mb-1">
              Campus Static Hero Photo URL (Optional)
            </label>
            <input
              type="text"
              value={settings.campus_fallback_image_url ?? ""}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  campus_fallback_image_url: e.target.value || null,
                })
              }
              placeholder="/images/campus/bist-main.jpg or Supabase storage URL"
              className="w-full px-3 py-2 rounded border border-[#c5b79f] bg-[#fffdf8] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1c1b18] mb-1">
              Rewind Opening Line
            </label>
            <input
              type="text"
              value={settings.rewind_opening_line}
              onChange={(e) =>
                setSettings({ ...settings, rewind_opening_line: e.target.value })
              }
              className="w-full px-3 py-2 rounded border border-[#c5b79f] bg-[#fffdf8] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1c1b18] mb-1">
              Rewind Closing Message 1
            </label>
            <textarea
              rows={2}
              value={settings.rewind_closing_line_1}
              onChange={(e) =>
                setSettings({ ...settings, rewind_closing_line_1: e.target.value })
              }
              className="w-full px-3 py-2 rounded border border-[#c5b79f] bg-[#fffdf8] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1c1b18] mb-1">
              Rewind Closing Message 2
            </label>
            <textarea
              rows={2}
              value={settings.rewind_closing_line_2}
              onChange={(e) =>
                setSettings({ ...settings, rewind_closing_line_2: e.target.value })
              }
              className="w-full px-3 py-2 rounded border border-[#c5b79f] bg-[#fffdf8] text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={busyId === "settings" || role !== "admin"}
            className="px-5 py-2.5 rounded-md bg-[#1c1b18] text-[#faf7f0] text-xs font-medium hover:bg-[#a94432] disabled:opacity-50"
          >
            {role !== "admin"
              ? "Admin Role Required to Save Settings"
              : "Save Batch Settings"}
          </button>
        </form>
      )}

      {/* 7. Audit Log */}
      {activeTab === "logs" && (
        <div className="space-y-2.5">
          {moderationLogs.length === 0 ? (
            <div className="scrapbook-card rounded-lg p-8 text-center text-sm text-[#5a554a]">
              No moderation actions logged yet.
            </div>
          ) : (
            moderationLogs.map((log) => (
              <div
                key={log.id}
                className="scrapbook-card rounded-md px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div>
                  <span className="font-typewriter uppercase text-[#a94432]">
                    {log.action}
                  </span>{" "}
                  <span className="text-[#5a554a]">({log.target_type})</span>
                  {log.notes ? (
                    <span className="text-[#7b7466] ml-2">— {log.notes}</span>
                  ) : null}
                </div>
                <span className="font-typewriter text-[#7b7466]">
                  {formatDateShort(log.created_at)}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
