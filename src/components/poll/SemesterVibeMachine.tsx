"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, CheckCircle2, Info } from "lucide-react";
import { PollOptionAggregate, VibeOptionKey } from "@/types/domain";
import { cn } from "@/lib/utils";

interface SemesterVibeMachineProps {
  semesterNumber: number;
  semesterTitle: string;
  initialAggregates: PollOptionAggregate[];
  hasVotedThisSemester: boolean;
}

export function SemesterVibeMachine({
  semesterNumber,
  semesterTitle,
  initialAggregates,
  hasVotedThisSemester: initialHasVoted,
}: SemesterVibeMachineProps) {
  const [aggregates, setAggregates] =
    useState<PollOptionAggregate[]>(initialAggregates);
  const [hasVoted, setHasVoted] = useState(initialHasVoted);
  const [selectedOption, setSelectedOption] = useState<VibeOptionKey | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showPrivacyInfo, setShowPrivacyInfo] = useState(false);

  const totalVotes = aggregates.reduce((sum, item) => sum + item.votes, 0);

  async function handleCastVote() {
    if (!selectedOption || submitting || hasVoted) return;
    setSubmitting(true);
    setErrorMsg(null);
    setFeedback(null);

    try {
      const tokenRes = await fetch("/api/polls/token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ semesterNumber }),
      });
      const tokenJson = await tokenRes.json();

      if (!tokenRes.ok) {
        setErrorMsg(
          tokenJson.error ?? "Could not issue an anonymous ballot token."
        );
        return;
      }

      const voteRes = await fetch("/api/polls/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: tokenJson.token,
          semesterNumber,
          optionKey: selectedOption,
        }),
      });
      const voteJson = await voteRes.json();

      if (!voteRes.ok) {
        setErrorMsg(voteJson.error ?? "Failed to record ballot.");
        return;
      }

      if (Array.isArray(voteJson.aggregates)) {
        setAggregates(voteJson.aggregates);
      } else {
        setAggregates((prev) =>
          prev.map((item) =>
            item.option_key === selectedOption
              ? { ...item, votes: item.votes + 1 }
              : item
          )
        );
      }

      setHasVoted(true);
      setFeedback("Your anonymous ballot for this semester has been counted.");
    } catch {
      setErrorMsg("Network error while submitting your vote.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="scrapbook-card rounded-lg p-6 sm:p-8">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#e9dfcb]">
        <div>
          <div className="flex items-center gap-2 font-typewriter text-[11px] uppercase tracking-[0.14em] text-[#b5412f]">
            <BarChart3 className="w-3.5 h-3.5" />
            <span>The Semester Vibe Machine • Sem {semesterNumber}</span>
          </div>
          <h3 className="font-editorial text-2xl font-semibold text-[#23201b] mt-1">
            How did &ldquo;{semesterTitle}&rdquo; actually feel?
          </h3>
          <p className="text-sm text-[#5c554a] mt-1">
            One anonymous vote per browser/student per semester — no sign-in
            required.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowPrivacyInfo((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-xs font-typewriter text-[#5c554a] hover:text-[#23201b] px-2.5 py-1.5 rounded border border-[#d9ceba] bg-[#faf6ee] shrink-0"
        >
          <Info className="w-3.5 h-3.5" />
          <span>Privacy Model</span>
        </button>
      </div>

      {showPrivacyInfo && (
        <div className="mt-4 p-4 rounded-md bg-[#faf6ee] border border-[#d9ceba] text-xs text-[#5c554a] space-y-1.5 leading-relaxed">
          <p className="font-semibold text-[#23201b]">
            One-Time Anonymous Ballot Token Architecture &amp; Limitations
          </p>
          <p>
            1. Eligibility check (<code>poll_eligibility</code>) records only a
            hashed visitor token for Semester {semesterNumber} — never your
            choice.
          </p>
          <p>
            2. A random one-time token is stored hashed (SHA-256) in{" "}
            <code>ballot_tokens</code> without any identity column.
          </p>
          <p>
            3. Casting the vote consumes that token and inserts only{" "}
            <code>(semester_number, option_key, hour_bucket)</code> into{" "}
            <code>anonymous_ballots</code>.
          </p>
          <p className="italic">
            Honest limitation: Provides database-level unlinkability rather than
            full cryptographic blind-signature anonymity against a compromised
            server runtime.
          </p>
        </div>
      )}

      {/* Options + Animated Results Bars */}
      <div className="mt-6 space-y-3">
        {aggregates.map((opt) => {
          const pct =
            totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
          const isSelected = selectedOption === opt.option_key;

          return (
            <div key={opt.option_key} className="space-y-1">
              <button
                type="button"
                disabled={hasVoted || submitting}
                onClick={() => setSelectedOption(opt.option_key)}
                className={cn(
                  "w-full text-left p-3.5 rounded-md border transition-colors",
                  isSelected
                    ? "border-[#b5412f] bg-[#f5e6e2]/50"
                    : "border-[#d9ceba] bg-[#fffdf8] hover:border-[#c0b199]",
                  hasVoted && "cursor-default hover:border-[#d9ceba]"
                )}
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="font-medium text-sm text-[#23201b]">
                      {opt.label}
                    </span>
                    <span className="block text-xs text-[#766d60] mt-0.5">
                      {opt.description}
                    </span>
                  </div>
                  <div className="text-right shrink-0 font-typewriter text-xs">
                    <span className="font-semibold text-[#23201b]">{pct}%</span>
                    <span className="block text-[11px] text-[#766d60]">
                      {opt.votes} {opt.votes === 1 ? "vote" : "votes"}
                    </span>
                  </div>
                </div>

                <div className="mt-2.5 h-2 w-full rounded-full bg-[#e9dfcb] overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.55, ease: "easeOut" }}
                    className={cn(
                      "h-full rounded-full",
                      isSelected ? "bg-[#b5412f]" : "bg-[#4e6b4a]"
                    )}
                  />
                </div>
              </button>
            </div>
          );
        })}
      </div>

      {/* Footer / Action */}
      <div className="mt-6 pt-4 border-t border-[#e9dfcb] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="font-typewriter text-xs text-[#766d60]">
          Total ballots cast: {totalVotes}
        </p>

        {hasVoted ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4e6b4a]">
            <CheckCircle2 className="w-4 h-4" />
            <span>You already voted for Semester {semesterNumber}</span>
          </span>
        ) : (
          <button
            type="button"
            disabled={!selectedOption || submitting}
            onClick={handleCastVote}
            className="px-4 py-2 rounded-md bg-[#23201b] text-[#f3ebdd] text-xs font-medium hover:bg-[#b5412f] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? "Submitting anonymous ballot..." : "Cast Anonymous Vote"}
          </button>
        )}
      </div>

      {feedback && (
        <p className="mt-3 text-xs text-[#4e6b4a] bg-[#e9dfcb] px-3 py-2 rounded">
          {feedback}
        </p>
      )}
      {errorMsg && (
        <p className="mt-3 text-xs text-[#b5412f] bg-[#f5e6e2] px-3 py-2 rounded">
          {errorMsg}
        </p>
      )}
    </div>
  );
}
