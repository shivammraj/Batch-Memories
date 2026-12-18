"use client";

import { useState } from "react";
import { Lock, Unlock, Mail, Send, ShieldCheck } from "lucide-react";
import { TimeCapsuleLetterPublic, TimeCapsuleRecipientType } from "@/types/domain";
import { formatDateShort } from "@/lib/utils";

const RECIPIENT_LABELS: Record<TimeCapsuleRecipientType, string> = {
  "future-self": "To My Future Self",
  friends: "To Friends",
  "entire-batch": "To the Entire Batch",
  "college-memories": "To Our College Memories",
};

export function TimeCapsuleClient({
  unlockAt,
  isUnlocked,
  initialLetters,
  defaultSenderName,
  defaultSemester,
}: {
  unlockAt: string;
  isUnlocked: boolean;
  initialLetters: TimeCapsuleLetterPublic[];
  defaultSenderName?: string;
  defaultSemester?: number;
}) {
  const [letters, setLetters] = useState<TimeCapsuleLetterPublic[]>(initialLetters);
  const [recipientType, setRecipientType] =
    useState<TimeCapsuleRecipientType>("future-self");
  const [recipientLabel, setRecipientLabel] = useState("");
  const [senderName, setSenderName] = useState(defaultSenderName ?? "");
  const [semesterWritten, setSemesterWritten] = useState<number>(
    defaultSemester ?? 8
  );
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSealLetter(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    setError(null);

    try {
      const res = await fetch("/api/time-capsule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientType,
          recipientLabel: recipientLabel.trim() || null,
          senderName: isAnonymous ? null : senderName.trim() || null,
          isAnonymous,
          semesterWritten,
          body,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Failed to seal letter.");
        return;
      }

      if (json.sealedLetter) {
        setLetters((prev) => [json.sealedLetter, ...prev]);
      }
      setBody("");
      setRecipientLabel("");
      setFeedback(
        "Your letter has been sealed in the Time Capsule database. Its contents remain unreadable until the unlock date."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-10">
      {/* Lock Status Banner */}
      <div className="scrapbook-card rounded-lg p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 font-typewriter text-xs uppercase tracking-wider text-[#b5412f]">
            {isUnlocked ? (
              <Unlock className="w-4 h-4 text-[#4e6b4a]" />
            ) : (
              <Lock className="w-4 h-4 text-[#b5412f]" />
            )}
            <span>
              {isUnlocked
                ? "Time Capsule Unlocked"
                : `Sealed Until ${formatDateShort(unlockAt)}`}
            </span>
          </div>
          <h2 className="font-editorial text-2xl font-semibold text-[#23201b]">
            {isUnlocked
              ? "The Batch Vault Has Opened"
              : "Letters Are Locked at the Database & API Level"}
          </h2>
          <p className="text-sm text-[#5c554a] max-w-2xl leading-relaxed">
            {isUnlocked
              ? "The configured unlock date has passed. All sealed batch letters are now readable."
              : "PostgreSQL Row Level Security and the server API refuse to return letter contents before the administrator-configured unlock timestamp. Any student can seal a letter without signing in."}
          </p>
        </div>

        <div className="px-5 py-4 rounded-md bg-[#e9dfcb] border border-[#c0b199] text-center shrink-0">
          <span className="block font-editorial text-3xl font-semibold text-[#23201b]">
            {letters.length}
          </span>
          <span className="font-typewriter text-[11px] uppercase tracking-wider text-[#5c554a]">
            {isUnlocked ? "Opened Letters" : "Sealed Envelopes"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Seal a Letter Form (Open to all students) */}
        <div className="lg:col-span-5 scrapbook-card rounded-lg p-6 space-y-5">
          <h3 className="font-editorial text-2xl font-semibold text-[#23201b]">
            Write a Letter to the Future
          </h3>

          <form onSubmit={handleSealLetter} className="space-y-4">
            <div>
              <label htmlFor="tc-recipient" className="block text-xs font-medium text-[#23201b] mb-1">
                Recipient
              </label>
              <select
                id="tc-recipient"
                value={recipientType}
                onChange={(e) =>
                  setRecipientType(e.target.value as TimeCapsuleRecipientType)
                }
                className="w-full px-3 py-2 rounded-md border border-[#c0b199] bg-[#fffdf8] text-sm"
              >
                {Object.entries(RECIPIENT_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="tc-label" className="block text-xs font-medium text-[#23201b] mb-1">
                  Addressed To (Optional)
                </label>
                <input
                  id="tc-label"
                  type="text"
                  value={recipientLabel}
                  onChange={(e) => setRecipientLabel(e.target.value)}
                  placeholder="e.g., Table 4 gang"
                  className="w-full px-3 py-2 rounded-md border border-[#c0b199] bg-[#fffdf8] text-sm"
                />
              </div>
              <div>
                <label htmlFor="tc-sem" className="block text-xs font-medium text-[#23201b] mb-1">
                  Written In Semester
                </label>
                <select
                  id="tc-sem"
                  value={semesterWritten}
                  onChange={(e) => setSemesterWritten(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-md border border-[#c0b199] bg-[#fffdf8] text-sm"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <option key={n} value={n}>
                      Semester {n}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {!isAnonymous && (
              <div>
                <label htmlFor="tc-sender" className="block text-xs font-medium text-[#23201b] mb-1">
                  Your Name (Optional)
                </label>
                <input
                  id="tc-sender"
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Your name or nickname"
                  className="w-full px-3 py-2 rounded-md border border-[#c0b199] bg-[#fffdf8] text-sm"
                />
              </div>
            )}

            <div>
              <label htmlFor="tc-body" className="block text-xs font-medium text-[#23201b] mb-1">
                Your Letter
              </label>
              <textarea
                id="tc-body"
                required
                minLength={10}
                rows={5}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write what you hope we remember when this capsule opens..."
                className="w-full px-3 py-2.5 rounded-md border border-[#c0b199] bg-[#fffdf8] text-sm leading-relaxed"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-[#23201b]">
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
              />
              <span>Seal anonymously (do not record my name)</span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-md bg-[#23201b] text-[#f3ebdd] text-sm font-medium hover:bg-[#b5412f] disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? "Sealing..." : "Seal in Time Capsule"}</span>
            </button>

            {feedback && (
              <p className="text-xs text-[#4e6b4a] bg-[#e9dfcb] px-3 py-2 rounded flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{feedback}</span>
              </p>
            )}
            {error && (
              <p className="text-xs text-[#b5412f] bg-[#f5e6e2] px-3 py-2 rounded">
                {error}
              </p>
            )}
          </form>
        </div>

        {/* Envelopes / Letters List */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="font-editorial text-2xl font-semibold text-[#23201b]">
            {isUnlocked ? "Unlocked Batch Letters" : "Sealed Envelopes Waiting"}
          </h3>

          {letters.length === 0 ? (
            <div className="scrapbook-card rounded-lg p-8 text-center text-sm text-[#5c554a]">
              No letters have been sealed in the Time Capsule yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {letters.map((letter) => (
                <article key={letter.id} className="scrapbook-card rounded-md p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2 font-typewriter text-[11px] text-[#766d60]">
                    <span className="px-2 py-0.5 rounded bg-[#e9dfcb] text-[#23201b]">
                      {RECIPIENT_LABELS[letter.recipient_type]}
                    </span>
                    {letter.semester_written ? (
                      <span>Sem {letter.semester_written}</span>
                    ) : null}
                  </div>

                  {letter.recipient_label ? (
                    <p className="font-editorial text-base font-semibold text-[#23201b]">
                      For: {letter.recipient_label}
                    </p>
                  ) : null}

                  {letter.is_unlocked && letter.body ? (
                    <p className="text-sm text-[#23201b] leading-relaxed whitespace-pre-wrap border-t border-[#e9dfcb] pt-3">
                      {letter.body}
                    </p>
                  ) : (
                    <div className="p-4 rounded bg-[#faf6ee] border border-dashed border-[#c0b199] flex items-center gap-2.5 text-xs text-[#766d60]">
                      <Mail className="w-4 h-4 text-[#b5412f] shrink-0" />
                      <span>
                        Sealed until {formatDateShort(unlockAt)}. Message body
                        withheld by server &amp; RLS policy.
                      </span>
                    </div>
                  )}

                  <div className="pt-2 border-t border-[#e9dfcb] flex items-center justify-between font-typewriter text-[11px] text-[#766d60]">
                    <span>
                      From:{" "}
                      {letter.is_anonymous
                        ? "Anonymous"
                        : letter.sender_display_name || "Batchmate"}
                    </span>
                    <span>{formatDateShort(letter.created_at)}</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
