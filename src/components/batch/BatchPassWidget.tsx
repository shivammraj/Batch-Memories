"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserCheck, Sparkles, ArrowRight, Edit3 } from "lucide-react";
import {
  BATCH_YEAR_OPTIONS,
  BIST_BRANCHES,
  STUDENT_YEAR_OPTIONS,
} from "@/lib/bist-defaults";
import { StudentBatchPass } from "@/types/domain";

export function BatchPassWidget({
  initialPass,
  compact = false,
}: {
  initialPass: StudentBatchPass | null;
  compact?: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(!initialPass);
  const [fullName, setFullName] = useState(initialPass?.fullName ?? "");
  const [batchLabel, setBatchLabel] = useState(
    initialPass?.batchLabel ?? "2022–2026"
  );
  const [studentYear, setStudentYear] = useState(
    initialPass?.studentYear ?? "3rd Year"
  );
  const [semesterNumber, setSemesterNumber] = useState<number>(
    initialPass?.semesterNumber ?? 5
  );
  const [branch, setBranch] = useState(
    initialPass?.branch ?? BIST_BRANCHES[0]
  );
  const [rollNumber, setRollNumber] = useState(initialPass?.rollNumber ?? "");
  const [aboutMe, setAboutMe] = useState(initialPass?.aboutMe ?? "");
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedNotice(null);

    try {
      const res = await fetch("/api/batch-pass", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          batchLabel,
          studentYear,
          semesterNumber,
          branch,
          rollNumber,
          aboutMe,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Could not save your student pass.");
        return;
      }

      try {
        localStorage.setItem("bist_batch_pass", JSON.stringify(json.batchPass));
      } catch {
        // ignore
      }

      setEditing(false);
      setSavedNotice("Personalised to your Year, Semester & Batch.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  if (!editing && initialPass) {
    return (
      <div className="scrapbook-card rounded-lg p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-l-4 border-l-[#b5412f]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 font-typewriter text-[11px] uppercase tracking-wider text-[#b5412f]">
            <UserCheck className="w-3.5 h-3.5" />
            <span>
              Your Batch Pass • {initialPass.batchLabel} • {initialPass.studentYear}
            </span>
          </div>
          <p className="font-editorial text-xl sm:text-2xl font-semibold text-[#23201b]">
            Welcome, {initialPass.fullName} — Semester {initialPass.semesterNumber}
          </p>
          <p className="text-xs sm:text-sm text-[#5c554a]">
            {initialPass.branch}
            {initialPass.rollNumber ? ` • Roll/ID: ${initialPass.rollNumber}` : ""}
            {initialPass.aboutMe ? ` — “${initialPass.aboutMe}”` : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href={`/chapters/${initialPass.semesterNumber}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#23201b] text-[#f3ebdd] text-xs font-medium hover:bg-[#b5412f] transition-colors"
          >
            <span>Open Sem {initialPass.semesterNumber}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href={`/contribute?semester=${initialPass.semesterNumber}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#b5412f] text-[#f3ebdd] text-xs font-medium hover:bg-[#963324] transition-colors"
          >
            <span>Add Memory</span>
          </Link>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-md border border-[#c0b199] bg-[#fffdf8] text-xs text-[#5c554a] hover:text-[#23201b]"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Change</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSave}
      className="scrapbook-card rounded-lg p-5 sm:p-7 space-y-4 border-t-4 border-t-[#b5412f]"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <p className="font-typewriter text-[11px] uppercase tracking-wider text-[#b5412f] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>No Sign-In Needed • Student Batch Pass</span>
          </p>
          <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#23201b] mt-0.5">
            Tell the archive your Year, Semester &amp; Batch
          </h2>
          {!compact && (
            <p className="text-xs sm:text-sm text-[#5c554a] mt-0.5">
              Personalises chapters, memories, and submission forms to your exact
              BIST batch — no password or email signup required.
            </p>
          )}
        </div>
        {initialPass && (
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="text-xs font-typewriter underline text-[#5c554a] self-start"
          >
            Cancel
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div>
          <label htmlFor="bp-name" className="block text-xs font-medium text-[#23201b] mb-1">
            Your Name / Nickname *
          </label>
          <input
            id="bp-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g., Aarav / Shivam"
            className="w-full px-3 py-2 rounded border border-[#c0b199] bg-[#fffdf8] text-sm"
          />
        </div>

        <div>
          <label htmlFor="bp-batch" className="block text-xs font-medium text-[#23201b] mb-1">
            Batch *
          </label>
          <select
            id="bp-batch"
            value={batchLabel}
            onChange={(e) => setBatchLabel(e.target.value)}
            className="w-full px-3 py-2 rounded border border-[#c0b199] bg-[#fffdf8] text-sm"
          >
            {BATCH_YEAR_OPTIONS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="bp-year" className="block text-xs font-medium text-[#23201b] mb-1">
            Current Year *
          </label>
          <select
            id="bp-year"
            value={studentYear}
            onChange={(e) => setStudentYear(e.target.value)}
            className="w-full px-3 py-2 rounded border border-[#c0b199] bg-[#fffdf8] text-sm"
          >
            {STUDENT_YEAR_OPTIONS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="bp-sem" className="block text-xs font-medium text-[#23201b] mb-1">
            Semester *
          </label>
          <select
            id="bp-sem"
            value={semesterNumber}
            onChange={(e) => setSemesterNumber(Number(e.target.value))}
            className="w-full px-3 py-2 rounded border border-[#c0b199] bg-[#fffdf8] text-sm"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
              <option key={s} value={s}>
                Semester {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="bp-branch" className="block text-xs font-medium text-[#23201b] mb-1">
            Branch *
          </label>
          <select
            id="bp-branch"
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            className="w-full px-3 py-2 rounded border border-[#c0b199] bg-[#fffdf8] text-sm"
          >
            {BIST_BRANCHES.map((br) => (
              <option key={br} value={br}>
                {br}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="bp-roll" className="block text-xs font-medium text-[#23201b] mb-1">
            Unique Roll / Enrollment No. (Optional)
          </label>
          <input
            id="bp-roll"
            type="text"
            value={rollNumber}
            onChange={(e) => setRollNumber(e.target.value)}
            placeholder="e.g., 0112CS221045"
            className="w-full px-3 py-2 rounded border border-[#c0b199] bg-[#fffdf8] text-sm"
          />
        </div>
      </div>

      <div>
        <label htmlFor="bp-about" className="block text-xs font-medium text-[#23201b] mb-1">
          One line about you in this batch (Optional)
        </label>
        <input
          id="bp-about"
          type="text"
          value={aboutMe}
          onChange={(e) => setAboutMe(e.target.value)}
          placeholder="e.g., Always at the canteen samosa counter between 11 AM labs"
          className="w-full px-3 py-2 rounded border border-[#c0b199] bg-[#fffdf8] text-sm"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        {savedNotice ? (
          <span className="text-xs text-[#4e6b4a] font-medium">{savedNotice}</span>
        ) : error ? (
          <span className="text-xs text-[#b5412f]">{error}</span>
        ) : (
          <span className="text-xs text-[#766d60]">
            Stored on your device so chapters &amp; forms adapt to you automatically.
          </span>
        )}

        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 rounded-md bg-[#b5412f] text-[#f3ebdd] text-xs font-medium hover:bg-[#963324] disabled:opacity-50"
        >
          {saving ? "Saving..." : "Personalise Archive For Me"}
        </button>
      </div>
    </form>
  );
}
