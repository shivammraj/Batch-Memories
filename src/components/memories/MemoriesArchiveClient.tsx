"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  MapPin,
  Calendar,
  Camera,
  Film,
  PlusCircle,
  Mic,
} from "lucide-react";
import { MemoryCategory, MemoryRecord, SemesterChapter } from "@/types/domain";
import { BIST_INSTITUTION, MEMORY_CATEGORY_META } from "@/lib/bist-defaults";
import { EmptyArchiveNotice } from "@/components/ui/EditorialPrimitives";
import { SemesterDial } from "@/components/ui/SemesterDial";
import { ThenVsNowSlider } from "@/components/memories/ThenVsNowSlider";
import { cn, formatDateShort } from "@/lib/utils";

export function MemoriesArchiveClient({
  memories,
  chapters,
  initialCategory = "all",
  initialSemester = "all",
}: {
  memories: MemoryRecord[];
  chapters: SemesterChapter[];
  initialCategory?: MemoryCategory | "all";
  initialSemester?: number | "all";
}) {
  const [selectedCategory, setSelectedCategory] = useState<
    MemoryCategory | "all"
  >(initialCategory);
  const [selectedSemester, setSelectedSemester] = useState<number | "all">(
    initialSemester
  );
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return memories.filter((m) => {
      if (
        selectedSemester !== "all" &&
        m.semester_number !== selectedSemester
      ) {
        return false;
      }
      if (selectedCategory !== "all" && m.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.story.toLowerCase().includes(q) ||
        (m.location_name ?? "").toLowerCase().includes(q) ||
        m.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [memories, selectedCategory, selectedSemester, searchQuery]);

  const uncapturedNotes = filtered.filter(
    (m) => m.category === "moments-nobody-captured"
  );
  const thenVsNowEntries = filtered.filter(
    (m) => m.category === "then-vs-now"
  );
  const standardEntries = filtered.filter(
    (m) =>
      m.category !== "moments-nobody-captured" && m.category !== "then-vs-now"
  );

  return (
    <div className="space-y-10">
      {/* Special Memory Collections */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {[
          {
            label: "People Who Made Our Journey",
            tag: "Faculty",
            action: () => setSelectedCategory("faculty-memories"),
            active: selectedCategory === "faculty-memories",
          },
          {
            label: "Inside Jokes Archive",
            tag: "Batch Jokes",
            action: () => setSelectedCategory("inside-jokes"),
            active: selectedCategory === "inside-jokes",
          },
          {
            label: "Moments Nobody Captured",
            tag: "Anonymous",
            action: () => setSelectedCategory("moments-nobody-captured"),
            active: selectedCategory === "moments-nobody-captured",
          },
          {
            label: "Friendship Timeline",
            tag: "Friendships",
            action: () => setSelectedCategory("friend-groups"),
            active: selectedCategory === "friend-groups",
          },
          {
            label: "Our Batch Soundtrack",
            tag: "Songs",
            action: () => setSelectedCategory("batch-soundtrack"),
            active: selectedCategory === "batch-soundtrack",
          },
        ].map((col) => (
          <button
            key={col.label}
            type="button"
            onClick={col.action}
            className={cn(
              "text-left p-3 rounded-md border transition-colors",
              col.active
                ? "bg-[#23201b] text-[#faf6ee] border-[#23201b]"
                : "bg-[#fffdf8] text-[#23201b] border-[#d9ceba] hover:border-[#b5412f]"
            )}
          >
            <span className="block font-typewriter text-[10px] uppercase tracking-wider text-[#b5412f]">
              {col.tag}
            </span>
            <span className="block font-editorial text-sm font-semibold mt-0.5 leading-snug">
              {col.label}
            </span>
          </button>
        ))}
        <Link
          href="/time-capsule"
          className="text-left p-3 rounded-md border border-[#d9ceba] bg-[#f7edd9]/60 hover:border-[#b5412f] transition-colors"
        >
          <span className="block font-typewriter text-[10px] uppercase tracking-wider text-[#b57c2e]">
            Sealed
          </span>
          <span className="block font-editorial text-sm font-semibold text-[#23201b] mt-0.5 leading-snug">
            Time Capsule →
          </span>
        </Link>
      </div>

      <SemesterDial
        value={selectedSemester}
        onChange={setSelectedSemester}
        label="Filter by Semester Dial"
      />

      {/* Filter Controls */}
      <div className="scrapbook-card rounded-lg p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#7b7466] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search approved stories, tags, canteen, classrooms, labs..."
              className="w-full pl-10 pr-4 py-2.5 rounded-md border border-[#c5b79f] bg-[#fffdf8] text-sm"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Link
              href="/voices"
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-md border border-[#4e6b4a]/40 bg-[#e6eee9] text-[#2f4f3e] text-xs font-medium hover:bg-[#d8e6de] shrink-0"
            >
              <Mic className="w-3.5 h-3.5" />
              <span>Batch Voices</span>
            </Link>
            <select
              aria-label="Filter by semester"
              value={selectedSemester === "all" ? "all" : String(selectedSemester)}
              onChange={(e) =>
                setSelectedSemester(
                  e.target.value === "all" ? "all" : Number(e.target.value)
                )
              }
              className="px-3 py-2.5 rounded-md border border-[#c5b79f] bg-[#fffdf8] text-xs font-medium"
            >
              <option value="all">All 8 Semesters</option>
              {chapters.map((ch) => (
                <option key={ch.id} value={ch.semester_number}>
                  {ch.code} — {ch.title}
                </option>
              ))}
            </select>

            <Link
              href="/contribute"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-[#a94432] text-[#faf7f0] text-xs font-medium hover:bg-[#8e3627] shrink-0"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Submit Memory</span>
            </Link>
          </div>
        </div>

        {/* Section / Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pt-2 pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={cn(
              "px-3 py-1.5 rounded-full text-xs font-medium border shrink-0 transition-colors",
              selectedCategory === "all"
                ? "bg-[#1c1b18] text-[#faf7f0] border-[#1c1b18]"
                : "bg-[#faf7f0] text-[#5a554a] border-[#ddd3c0] hover:text-[#1c1b18]"
            )}
          >
            All Sections ({memories.length})
          </button>

          {(Object.keys(MEMORY_CATEGORY_META) as MemoryCategory[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-medium border shrink-0 transition-colors",
                selectedCategory === cat
                  ? "bg-[#a94432] text-[#faf7f0] border-[#a94432]"
                  : "bg-[#faf7f0] text-[#5a554a] border-[#ddd3c0] hover:text-[#1c1b18]"
              )}
            >
              {MEMORY_CATEGORY_META[cat].shortLabel}
            </button>
          ))}
        </div>
      </div>

      {/* Empty state if zero matching approved items */}
      {filtered.length === 0 && (
        <EmptyArchiveNotice
          title={
            selectedCategory === "all"
              ? "Your story begins here."
              : `Your story in "${MEMORY_CATEGORY_META[selectedCategory].label}" begins here.`
          }
          message={
            selectedCategory === "moments-nobody-captured"
              ? BIST_INSTITUTION.momentsNobodyCapturedPrompt
              : "Your story begins here. Add the first memory from this place — no fictional or AI-generated stories are ever shown."
          }
          category={selectedCategory === "all" ? undefined : selectedCategory}
          ctaLabel="Contribute to this section"
        />
      )}

      {/* 1. The Moments Nobody Captured (Handwritten Anonymous Wall) */}
      {uncapturedNotes.length > 0 && (
        <section className="space-y-4">
          <div className="border-b border-[#ddd3c0] pb-3">
            <p className="font-typewriter text-xs uppercase tracking-wider text-[#a94432]">
              Anonymous Memory Wall
            </p>
            <h2 className="font-editorial text-2xl font-semibold text-[#1c1b18] mt-1">
              The Moments Nobody Captured
            </h2>
            <p className="text-sm text-[#5a554a] italic mt-1">
              &ldquo;{BIST_INSTITUTION.momentsNobodyCapturedPrompt}&rdquo;
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {uncapturedNotes.map((note, idx) => (
              <Link
                key={note.id}
                href={`/memories/${note.id}`}
                className={cn(
                  "notebook-rules rounded-sm p-6 border border-[#d6cbb7] shadow-sm hover:shadow-md transition-transform block",
                  idx % 2 === 0 ? "-rotate-[0.6deg]" : "rotate-[0.6deg]"
                )}
              >
                <p className="font-handwritten text-2xl text-[#1c1b18] leading-snug">
                  &ldquo;{note.story}&rdquo;
                </p>
                <div className="mt-4 pt-2 border-t border-[#ddd3c0]/70 flex items-center justify-between font-typewriter text-[11px] text-[#7b7466]">
                  <span>Sem {note.semester_number}</span>
                  <span>Anonymous</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 2. Then vs Now Interactive Comparison Sliders */}
      {thenVsNowEntries.length > 0 && (
        <section className="space-y-4">
          <div className="border-b border-[#ddd3c0] pb-3">
            <p className="font-typewriter text-xs uppercase tracking-wider text-[#a94432]">
              Interactive Comparison
            </p>
            <h2 className="font-editorial text-2xl font-semibold text-[#1c1b18] mt-1">
              Then vs Now Across Semesters
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {thenVsNowEntries.map((entry) => {
              const thenPhoto = entry.media.find((m) => m.then_or_now === "then");
              const nowPhoto = entry.media.find((m) => m.then_or_now === "now");
              if (!thenPhoto?.public_url || !nowPhoto?.public_url) return null;
              return (
                <div key={entry.id} className="space-y-2">
                  <ThenVsNowSlider
                    thenUrl={thenPhoto.public_url}
                    nowUrl={nowPhoto.public_url}
                    thenLabel={thenPhoto.semester_label || "Then"}
                    nowLabel={nowPhoto.semester_label || "Now"}
                    altTitle={entry.title}
                  />
                  <div className="flex items-center justify-between px-1">
                    <Link
                      href={`/memories/${entry.id}`}
                      className="font-editorial text-lg font-semibold text-[#1c1b18] hover:text-[#a94432]"
                    >
                      {entry.title}
                    </Link>
                    {entry.location_name ? (
                      <span className="font-typewriter text-xs text-[#7b7466]">
                        {entry.location_name}
                      </span>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. Standard Scrapbook Memories */}
      {standardEntries.length > 0 && (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {standardEntries.map((mem) => {
            const firstPhoto = mem.media.find((m) => m.media_type === "photo");
            const hasVideo = mem.media.some((m) => m.media_type === "video");
            const catMeta = MEMORY_CATEGORY_META[mem.category];

            return (
              <Link
                key={mem.id}
                href={`/memories/${mem.id}`}
                className="scrapbook-card rounded-md overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  {firstPhoto?.public_url && (
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#ede6d6] border-b border-[#ddd3c0]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={firstPhoto.public_url}
                        alt={mem.title}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      />
                    </div>
                  )}

                  <div className="p-5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-typewriter text-[#7b7466]">
                      <span className="px-2 py-0.5 rounded bg-[#ede6d6] text-[#1c1b18]">
                        Sem {mem.semester_number} •{" "}
                        {catMeta?.shortLabel ?? mem.category}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        {firstPhoto ? <Camera className="w-3 h-3" /> : null}
                        {hasVideo ? <Film className="w-3 h-3" /> : null}
                      </span>
                    </div>

                    <h3 className="font-editorial text-xl font-semibold text-[#1c1b18] group-hover:text-[#a94432] transition-colors">
                      {mem.title}
                    </h3>

                    <p className="text-sm text-[#5a554a] line-clamp-3 leading-relaxed">
                      {mem.story}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-3 border-t border-[#ede6d6] flex items-center justify-between text-[11px] font-typewriter text-[#7b7466]">
                  <span className="truncate">
                    {mem.is_anonymous
                      ? "Anonymous"
                      : mem.display_author_name || "Batch Member"}
                  </span>
                  <span className="inline-flex items-center gap-1 shrink-0">
                    {mem.location_name ? (
                      <>
                        <MapPin className="w-3 h-3" />
                        <span className="max-w-[120px] truncate">
                          {mem.location_name}
                        </span>
                      </>
                    ) : mem.event_date ? (
                      <>
                        <Calendar className="w-3 h-3" />
                        <span>{formatDateShort(mem.event_date)}</span>
                      </>
                    ) : (
                      <span className="text-[#a94432]">Read →</span>
                    )}
                  </span>
                </div>
              </Link>
            );
          })}
        </section>
      )}
    </div>
  );
}
