"use client";

import { useState } from "react";

export function ThenVsNowSlider({
  thenUrl,
  nowUrl,
  thenLabel,
  nowLabel,
  altTitle,
}: {
  thenUrl: string;
  nowUrl: string;
  thenLabel: string;
  nowLabel: string;
  altTitle: string;
}) {
  const [splitPercent, setSplitPercent] = useState(50);

  return (
    <div className="photo-frame rounded-md space-y-3">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-sm bg-[#ede6d6] select-none">
        {/* NOW image (full layer beneath) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={nowUrl}
          alt={`${altTitle} — ${nowLabel}`}
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* THEN image (clipped left side) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={thenUrl}
            alt={`${altTitle} — ${thenLabel}`}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Vertical divider */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-[#faf7f0] shadow-[0_0_8px_rgba(0,0,0,0.45)] pointer-events-none"
          style={{ left: `${splitPercent}%` }}
        >
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-[#1c1b18] text-[#faf7f0] border-2 border-[#faf7f0] flex items-center justify-center font-typewriter text-[10px]">
            ↔
          </div>
        </div>

        {/* Labels */}
        <span className="absolute top-3 left-3 px-2 py-0.5 rounded bg-[#1c1b18]/80 text-[#faf7f0] font-typewriter text-[11px]">
          {thenLabel}
        </span>
        <span className="absolute top-3 right-3 px-2 py-0.5 rounded bg-[#a94432]/90 text-[#faf7f0] font-typewriter text-[11px]">
          {nowLabel}
        </span>
      </div>

      {/* Accessible range control */}
      <div className="flex items-center gap-3 px-1">
        <span className="font-typewriter text-[11px] text-[#5a554a] shrink-0">
          {thenLabel}
        </span>
        <input
          type="range"
          min={0}
          max={100}
          value={splitPercent}
          onChange={(e) => setSplitPercent(Number(e.target.value))}
          aria-label={`Compare ${thenLabel} and ${nowLabel} for ${altTitle}`}
          className="w-full accent-[#a94432] cursor-ew-resize"
        />
        <span className="font-typewriter text-[11px] text-[#a94432] shrink-0">
          {nowLabel}
        </span>
      </div>
    </div>
  );
}
