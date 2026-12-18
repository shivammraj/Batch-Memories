"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Hourglass, MapPin, PlusCircle, Sparkles, User } from "lucide-react";
import { StudentBatchPass, StudentCardRecord } from "@/types/domain";
import {
  BATCH_YEAR_OPTIONS,
  BIST_BRANCHES,
  STUDENT_YEAR_OPTIONS,
} from "@/lib/bist-defaults";
import { EmptyArchiveNotice } from "@/components/ui/EditorialPrimitives";
import { cn } from "@/lib/utils";

export function BatchmatesClient({
  cards,
  batchPass,
}: {
  cards: StudentCardRecord[];
  batchPass: StudentBatchPass | null;
}) {
  const [selectedBatch, setSelectedBatch] = useState<string>(
    batchPass?.batchLabel ?? "all"
  );
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [selectedBranch, setSelectedBranch] = useState<string>("all");

  const filtered = useMemo(() => {
    return cards.filter((c) => {
      if (selectedBatch !== "all" && c.batch_label !== selectedBatch) return false;
      if (selectedYear !== "all" && c.student_year !== selectedYear) return false;
      if (selectedBranch !== "all" && c.branch !== selectedBranch) return false;
      return true;
    });
  }, [cards, selectedBatch, selectedYear, selectedBranch]);

  return (
    <div className="space-y-8">
      {/* Filter Bar */}
      <div className="scrapbook-card rounded-lg p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-typewriter text-[#b5412f]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {batchPass
                ? `Filtered/Tailored for ${batchPass.batchLabel} (${batchPass.studentYear}, Sem ${batchPass.semesterNumber})`
                : "Filter by Batch, Year & Branch"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              href="/time-capsule"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#c0b199] bg-[#fffdf8] text-[#23201b] text-xs font-medium hover:bg-[#e9dfcb]"
            >
              <Hourglass className="w-3.5 h-3.5 text-[#b57c2e]" />
              <span>Time Capsule</span>
            </Link>
            <Link
              href="/contribute?type=student_card"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#b5412f] text-[#f3ebdd] text-xs font-medium hover:bg-[#963324]"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Add Your Batchmate Card</span>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="bm-batch" className="block text-[11px] font-typewriter text-[#5c554a] mb-1">
              Batch
            </label>
            <select
              id="bm-batch"
              value={selectedBatch}
              onChange={(e) => setSelectedBatch(e.target.value)}
              className="w-full px-3 py-2 rounded border border-[#c0b199] bg-[#fffdf8] text-xs"
            >
              <option value="all">All Batches</option>
              {BATCH_YEAR_OPTIONS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="bm-year" className="block text-[11px] font-typewriter text-[#5c554a] mb-1">
              Year
            </label>
            <select
              id="bm-year"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full px-3 py-2 rounded border border-[#c0b199] bg-[#fffdf8] text-xs"
            >
              <option value="all">All Years</option>
              {STUDENT_YEAR_OPTIONS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="bm-branch" className="block text-[11px] font-typewriter text-[#5c554a] mb-1">
              Branch
            </label>
            <select
              id="bm-branch"
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className="w-full px-3 py-2 rounded border border-[#c0b199] bg-[#fffdf8] text-xs"
            >
              <option value="all">All Branches</option>
              {BIST_BRANCHES.map((br) => (
                <option key={br} value={br}>
                  {br}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyArchiveNotice
          title="Your story begins here."
          message="Every verified student can add their own batch card — Name, Year, Semester, Branch, Favourite BIST Spot, and a note for the batch — without exposing roll numbers."
          ctaHref="/contribute?type=student_card"
          ctaLabel="Add Your Batchmate Card"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((card) => (
            <article
              key={card.id}
              className={cn(
                "scrapbook-card rounded-lg overflow-hidden flex flex-col justify-between",
                batchPass?.batchLabel === card.batch_label && "border-[#b5412f]/50"
              )}
            >
              <div>
                {card.photo_url ? (
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#e9dfcb] border-b border-[#d9ceba]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={card.photo_url}
                      alt={card.full_name}
                      className="w-full h-full object-cover film-grade"
                    />
                  </div>
                ) : null}

                <div className="p-5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-typewriter text-[11px] text-[#766d60]">
                    <span className="px-2 py-0.5 rounded bg-[#e9dfcb] text-[#23201b]">
                      {card.batch_label} • {card.student_year}
                    </span>
                    {card.semester_number ? (
                      <span>Sem {card.semester_number}</span>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-[#b5412f] shrink-0" />
                    <h2 className="font-editorial text-xl font-semibold text-[#23201b]">
                      {card.full_name}
                      {card.nickname ? (
                        <span className="font-normal text-sm text-[#5c554a]">
                          {" "}
                          (&ldquo;{card.nickname}&rdquo;)
                        </span>
                      ) : null}
                    </h2>
                  </div>

                  <p className="font-typewriter text-xs text-[#4a6a8a]">
                    {card.branch}
                  </p>

                  <p className="text-sm text-[#5c554a] leading-relaxed">
                    {card.about_me}
                  </p>

                  {card.one_line_for_batch ? (
                    <p className="font-handwritten text-xl text-[#23201b] pt-1">
                      &ldquo;{card.one_line_for_batch}&rdquo;
                    </p>
                  ) : null}
                </div>
              </div>

              {card.favourite_spot ? (
                <div className="px-5 py-3 border-t border-[#e9dfcb] flex items-center gap-1.5 text-xs font-typewriter text-[#766d60]">
                  <MapPin className="w-3.5 h-3.5 text-[#b5412f]" />
                  <span>Spot: {card.favourite_spot}</span>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
