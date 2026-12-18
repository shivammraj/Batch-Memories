"use client";

import { useState } from "react";
import { ShieldCheck, CheckCircle2, AlertCircle } from "lucide-react";

export function TakedownFormClient() {
  const [memoryId, setMemoryId] = useState("");
  const [requesterName, setRequesterName] = useState("");
  const [requesterContact, setRequesterContact] = useState("");
  const [relation, setRelation] = useState<
    "depicted-student" | "faculty" | "family" | "other"
  >("depicted-student");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);
    setError(null);

    try {
      const res = await fetch("/api/takedowns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          memoryId: memoryId.trim() || null,
          requesterName,
          requesterContact,
          relation,
          reason,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Could not submit takedown request.");
        return;
      }
      setMessage(json.message);
      setMemoryId("");
      setRequesterName("");
      setRequesterContact("");
      setReason("");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="scrapbook-card rounded-lg p-6 sm:p-8 space-y-4">
      <div className="flex items-center gap-2 font-typewriter text-xs uppercase tracking-wider text-[#b5412f]">
        <ShieldCheck className="w-4 h-4" />
        <span>No Login Required • Immediate Review Queue</span>
      </div>
      <h2 className="font-editorial text-2xl font-semibold text-[#23201b]">
        Request Content Removal or Correction
      </h2>
      <p className="text-sm text-[#5c554a]">
        If you appear in a photograph, video, audio recording, or text memory and
        want it hidden or removed, submit this form. Items referenced by ID are
        hidden immediately pending moderator confirmation (target resolution ≤ 72 hours).
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="td-name" className="block text-xs font-medium text-[#23201b] mb-1">
            Your Name
          </label>
          <input
            id="td-name"
            type="text"
            required
            value={requesterName}
            onChange={(e) => setRequesterName(e.target.value)}
            className="w-full px-3 py-2 rounded border border-[#c0b199] bg-[#fffdf8] text-sm"
          />
        </div>
        <div>
          <label htmlFor="td-contact" className="block text-xs font-medium text-[#23201b] mb-1">
            Email or Phone for Confirmation
          </label>
          <input
            id="td-contact"
            type="text"
            required
            value={requesterContact}
            onChange={(e) => setRequesterContact(e.target.value)}
            className="w-full px-3 py-2 rounded border border-[#c0b199] bg-[#fffdf8] text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="td-relation" className="block text-xs font-medium text-[#23201b] mb-1">
            Your Relation
          </label>
          <select
            id="td-relation"
            value={relation}
            onChange={(e) =>
              setRelation(
                e.target.value as "depicted-student" | "faculty" | "family" | "other"
              )
            }
            className="w-full px-3 py-2 rounded border border-[#c0b199] bg-[#fffdf8] text-sm"
          >
            <option value="depicted-student">Depicted Student / Batchmate</option>
            <option value="faculty">Faculty / Staff Member</option>
            <option value="family">Family Member</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label htmlFor="td-id" className="block text-xs font-medium text-[#23201b] mb-1">
            Memory UUID (Optional, from URL)
          </label>
          <input
            id="td-id"
            type="text"
            value={memoryId}
            onChange={(e) => setMemoryId(e.target.value)}
            placeholder="Paste UUID from /memories/<id>"
            className="w-full px-3 py-2 rounded border border-[#c0b199] bg-[#fffdf8] text-sm"
          />
        </div>
      </div>

      <div>
        <label htmlFor="td-reason" className="block text-xs font-medium text-[#23201b] mb-1">
          What should be removed or corrected?
        </label>
        <textarea
          id="td-reason"
          required
          minLength={8}
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="w-full px-3 py-2 rounded border border-[#c0b199] bg-[#fffdf8] text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="px-5 py-2.5 rounded-md bg-[#b5412f] text-[#f3ebdd] text-xs font-medium hover:bg-[#963324] disabled:opacity-50"
      >
        {submitting ? "Submitting..." : "Submit Takedown Request"}
      </button>

      {message && (
        <p className="text-xs text-[#4e6b4a] bg-[#e9dfcb] px-3 py-2 rounded flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{message}</span>
        </p>
      )}
      {error && (
        <p className="text-xs text-[#b5412f] bg-[#f5e6e2] px-3 py-2 rounded flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </form>
  );
}
