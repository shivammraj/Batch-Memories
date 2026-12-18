"use client";

import { useState } from "react";
import { Flag, CheckCircle2 } from "lucide-react";

export function ReportButton({
  targetType,
  targetId,
}: {
  targetType: "memory" | "audio" | "achievement";
  targetId: string;
  isAuthenticated?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(
    "Missing consent / identifiable person wants removal"
  );
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [doneMsg, setDoneMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  async function submitReport(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrMsg(null);

    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetType,
          targetId,
          reason,
          details: details.trim() || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrMsg(json.error ?? "Failed to submit report.");
        return;
      }
      setDoneMsg(json.message || "Report sent to batch moderators for review.");
      setOpen(false);
    } finally {
      setSubmitting(false);
    }
  }

  if (doneMsg) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-[#4e6b4a]">
        <CheckCircle2 className="w-3.5 h-3.5" />
        <span>{doneMsg}</span>
      </span>
    );
  }

  return (
    <div id="report" className="inline-block">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#d9ceba] bg-[#fffdf8] text-xs text-[#5c554a] hover:text-[#b5412f] hover:border-[#b5412f] transition-colors"
      >
        <Flag className="w-3.5 h-3.5" />
        <span>Report Content</span>
      </button>

      {open && (
        <div className="mt-3 p-4 rounded-md border border-[#c0b199] bg-[#faf6ee] max-w-md space-y-3">
          <form onSubmit={submitReport} className="space-y-3">
            <p className="text-xs font-semibold text-[#23201b]">
              Report this archive entry to moderators
            </p>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-2.5 py-2 rounded border border-[#c0b199] bg-[#fffdf8] text-xs"
            >
              <option value="Missing consent / identifiable person wants removal">
                Missing consent / identifiable person wants removal
              </option>
              <option value="Disrespectful or targeted harassment">
                Disrespectful or targeted harassment
              </option>
              <option value="Inaccurate or fabricated information">
                Inaccurate or fabricated information
              </option>
              <option value="Other moderation concern">
                Other moderation concern
              </option>
            </select>
            <textarea
              rows={2}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Optional context for moderators..."
              className="w-full px-2.5 py-2 rounded border border-[#c0b199] bg-[#fffdf8] text-xs"
            />
            {errMsg ? <p className="text-xs text-[#b5412f]">{errMsg}</p> : null}
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={submitting}
                className="px-3 py-1.5 rounded bg-[#b5412f] text-[#f3ebdd] text-xs font-medium"
              >
                {submitting ? "Sending..." : "Submit Report"}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="px-3 py-1.5 rounded border border-[#c0b199] text-xs"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
