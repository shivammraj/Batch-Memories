"use client";

import { cn } from "@/lib/utils";

interface SemesterDialProps {
  value: number | "all";
  onChange: (next: number | "all") => void;
  label?: string;
}

export function SemesterDial({
  value,
  onChange,
  label = "Semester Time Dial",
}: SemesterDialProps) {
  const numericVal = value === "all" ? 0 : value;

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = Math.min(8, numericVal + 1);
      onChange(next === 0 ? "all" : next);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      const next = Math.max(0, numericVal - 1);
      onChange(next === 0 ? "all" : next);
    }
  }

  return (
    <div
      className="rounded-md border border-[#d9ceba] bg-[#fffdf8] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      role="group"
      aria-label={label}
    >
      <div className="flex items-center gap-2 shrink-0">
        <span className="font-typewriter text-[11px] uppercase tracking-wider text-[#b5412f]">
          {label}
        </span>
        <span className="sr-only" aria-live="polite">
          {value === "all" ? "Showing all eight semesters" : `Semester ${value} of 8`}
        </span>
      </div>

      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={8}
        aria-valuenow={numericVal}
        aria-valuetext={
          value === "all" ? "All four years" : `Semester ${value} of 8`
        }
        onKeyDown={handleKeyDown}
        className="flex items-center gap-1.5 overflow-x-auto py-0.5"
      >
        <button
          type="button"
          onClick={() => onChange("all")}
          className={cn(
            "px-2.5 py-1.5 min-h-[36px] rounded text-xs font-typewriter transition-colors shrink-0",
            value === "all"
              ? "bg-[#23201b] text-[#f3ebdd]"
              : "bg-[#f3ebdd] text-[#5c554a] hover:text-[#23201b]"
          )}
        >
          All 4 Yrs
        </button>

        {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => {
          const active = value === sem;
          return (
            <button
              key={sem}
              type="button"
              onClick={() => onChange(sem)}
              className={cn(
                "w-9 min-h-[36px] rounded text-xs font-typewriter transition-colors shrink-0",
                active
                  ? "bg-[#b5412f] text-[#f3ebdd] font-semibold"
                  : "bg-[#f3ebdd] text-[#5c554a] hover:bg-[#e9dfcb] hover:text-[#23201b]"
              )}
              aria-label={`Semester ${sem}`}
            >
              S{sem}
            </button>
          );
        })}
      </div>
    </div>
  );
}
