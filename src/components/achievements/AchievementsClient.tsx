"use client";

import { useState } from "react";
import Link from "next/link";
import { Award, ExternalLink, PlusCircle, Calendar } from "lucide-react";
import { AchievementCategory, AchievementRecord } from "@/types/domain";
import { ACHIEVEMENT_CATEGORIES } from "@/lib/bist-defaults";
import { EmptyArchiveNotice } from "@/components/ui/EditorialPrimitives";
import { ReportButton } from "@/components/memories/ReportButton";
import { cn, formatDateShort } from "@/lib/utils";

export function AchievementsClient({
  achievements,
  isAuthenticated,
}: {
  achievements: AchievementRecord[];
  isAuthenticated: boolean;
}) {
  const [selectedCategory, setSelectedCategory] = useState<
    AchievementCategory | "all"
  >("all");

  const filtered = achievements.filter((a) =>
    selectedCategory === "all" ? true : a.category === selectedCategory
  );

  return (
    <div className="space-y-8">
      {/* Category Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={cn(
              "px-3 py-1.5 rounded-full text-xs font-medium border shrink-0 transition-colors",
              selectedCategory === "all"
                ? "bg-[#1c1b18] text-[#faf7f0] border-[#1c1b18]"
                : "bg-[#fffdf8] text-[#5a554a] border-[#ddd3c0] hover:text-[#1c1b18]"
            )}
          >
            All Contributions ({achievements.length})
          </button>

          {(Object.keys(ACHIEVEMENT_CATEGORIES) as AchievementCategory[]).map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  "px-3 py-1.5 rounded-full text-xs font-medium border shrink-0 transition-colors",
                  selectedCategory === cat
                    ? "bg-[#2f4f3e] text-[#faf7f0] border-[#2f4f3e]"
                    : "bg-[#fffdf8] text-[#5a554a] border-[#ddd3c0] hover:text-[#1c1b18]"
                )}
              >
                {ACHIEVEMENT_CATEGORIES[cat]}
              </button>
            )
          )}
        </div>

        <Link
          href="/contribute?type=achievement"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#a94432] text-[#faf7f0] text-xs font-medium hover:bg-[#8e3627] shrink-0"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Add Achievement</span>
        </Link>
      </div>

      {filtered.length === 0 ? (
        <EmptyArchiveNotice
          title="No milestones recorded in this category yet"
          message="This archive celebrates hackathons, projects, internships, certifications, cultural activities, and personal milestones equally — with zero rankings or leaderboards."
          ctaHref="/contribute?type=achievement"
          ctaLabel="Share a Milestone"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((ach) => (
            <article
              key={ach.id}
              className="scrapbook-card rounded-lg p-6 flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 font-typewriter text-[11px] text-[#7b7466]">
                  <span className="px-2 py-0.5 rounded bg-[#e6eee9] text-[#2f4f3e]">
                    {ACHIEVEMENT_CATEGORIES[ach.category]}
                  </span>
                  {ach.semester_number ? (
                    <span>Sem {ach.semester_number}</span>
                  ) : null}
                </div>

                <h2 className="font-editorial text-xl font-semibold text-[#1c1b18] mt-3">
                  {ach.title}
                </h2>
                {ach.organization_or_event ? (
                  <p className="font-typewriter text-xs text-[#a94432] mt-1">
                    {ach.organization_or_event}
                  </p>
                ) : null}

                <p className="text-sm text-[#5a554a] mt-2.5 leading-relaxed">
                  {ach.description}
                </p>
              </div>

              <div className="pt-4 border-t border-[#ede6d6] space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs text-[#1c1b18] font-medium">
                  <Award className="w-3.5 h-3.5 text-[#b57c2e] shrink-0" />
                  <span>{ach.participants_display}</span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-typewriter text-[#7b7466]">
                  {ach.achieved_on ? (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {formatDateShort(ach.achieved_on)}
                    </span>
                  ) : (
                    <span />
                  )}

                  {ach.evidence_url ? (
                    <a
                      href={ach.evidence_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#a94432] hover:underline"
                    >
                      <span>Link</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : null}
                </div>

                <ReportButton
                  targetType="achievement"
                  targetId={ach.id}
                  isAuthenticated={isAuthenticated}
                />
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
