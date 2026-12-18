"use client";

import dynamic from "next/dynamic";
import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  Compass,
  MapPin,
  Upload,
  ExternalLink,
  Sun,
  Sunset,
  Moon,
  Video,
} from "lucide-react";
import { BIST_INSTITUTION } from "@/lib/bist-defaults";
import type { CampusVibeMode } from "@/components/campus/CampusWebGLScene";
import { CampusHotspot } from "@/types/domain";
import { cn } from "@/lib/utils";

const CampusWebGLScene = dynamic(
  () =>
    import("./CampusWebGLScene").then((mod) => ({
      default: mod.CampusWebGLScene,
    })),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center bg-[#17140f] text-[#f3ebdd] font-typewriter text-xs">
        Loading 3D Campus Preview...
      </div>
    ),
  }
);

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

export function HomeCampusHero({
  campusGlbUrl,
  campusPhotoUrl,
  hotspots,
}: {
  campusGlbUrl: string | null;
  campusPhotoUrl: string | null;
  hotspots: CampusHotspot[];
}) {
  const [vibe, setVibe] = useState<CampusVibeMode>("golden-hour");
  const [flyActive, setFlyActive] = useState(true);
  const [fallbackStatic, setFallbackStatic] = useState(false);

  const webglSupported = useSyncExternalStore(
    () => () => {},
    () => detectWebGLSupport(),
    () => true
  );

  const show3D = !campusPhotoUrl && webglSupported && !fallbackStatic;

  return (
    <div className="photo-frame rounded-md overflow-hidden">
      <div className="relative aspect-[16/10] w-full bg-[#17140f] overflow-hidden rounded-sm border border-[#d9ceba]">
        {campusPhotoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={campusPhotoUrl}
            alt="Bansal Institute of Science & Technology (BIST), Bhopal Campus"
            className="w-full h-full object-cover film-grade"
          />
        ) : show3D ? (
          <CampusWebGLScene
            campusGlbUrl={campusGlbUrl}
            hotspots={hotspots}
            selectedHotspot={null}
            semesterFilter="all"
            vibe={vibe}
            flythroughActive={flyActive}
            hideOverlays
            memoryCounts={{}}
            onSelectHotspot={() => {}}
            onFallbackToStatic={() => setFallbackStatic(true)}
            onFlythroughComplete={() => setFlyActive(false)}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#231d17] via-[#2f261d] to-[#1a1612] text-[#faf6ee]">
            <span className="font-typewriter text-[10px] uppercase tracking-[0.18em] text-[#f2d04b] mb-2">
              Kokta Campus • Bhopal
            </span>
            <p className="font-editorial text-xl sm:text-2xl font-semibold text-[#faf6ee] max-w-md">
              {BIST_INSTITUTION.collegeName}
            </p>
            <p className="text-xs sm:text-sm text-[#d9ceba] mt-1.5 max-w-md">
              {BIST_INSTITUTION.campusAddress}
            </p>
            <Link
              href="/contribute"
              className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#f2d04b] text-[#1c1b18] text-xs font-medium hover:bg-[#e6c23a] transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Share first campus photo</span>
            </Link>
          </div>
        )}

        {/* Top-left coordinate & status pill */}
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
          <a
            href={BIST_INSTITUTION.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#17140f]/85 text-[#f3ebdd] px-2.5 py-1 rounded text-[11px] font-typewriter inline-flex items-center gap-1.5 hover:bg-[#b5412f] transition-colors"
          >
            <MapPin className="w-3 h-3 text-[#f2d04b]" />
            <span>23.2677° N, 77.5090° E • Kokta</span>
            <ExternalLink className="w-2.5 h-2.5 opacity-75" />
          </a>
        </div>

        {/* Bottom controls overlay */}
        {show3D && (
          <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1 bg-[#17140f]/85 p-1 rounded border border-[#3e3930]">
              {[
                { id: "morning" as const, icon: Sun, label: "Morning" },
                { id: "golden-hour" as const, icon: Sunset, label: "Golden" },
                { id: "night-lamp" as const, icon: Moon, label: "Night" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setVibe(item.id)}
                    className={cn(
                      "px-2 py-1 rounded text-[10px] font-typewriter inline-flex items-center gap-1 transition-colors",
                      vibe === item.id
                        ? "bg-[#b5412f] text-[#f3ebdd]"
                        : "text-[#e9dfcb]/80 hover:text-[#f3ebdd]"
                    )}
                  >
                    <Icon className="w-3 h-3" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setFlyActive((p) => !p)}
              className="bg-[#17140f]/85 text-[#f3ebdd] px-2.5 py-1.5 rounded border border-[#3e3930] text-[10px] font-typewriter inline-flex items-center gap-1 hover:border-[#f2d04b]"
            >
              <Video className="w-3 h-3 text-[#f2d04b]" />
              <span>{flyActive ? "Pause 3D Reel" : "Replay 3D Reel"}</span>
            </button>
          </div>
        )}
      </div>

      <div className="pt-3 px-1 flex flex-wrap items-center justify-between gap-3 text-xs text-[#5c554a]">
        <span className="font-handwritten text-base text-[#23201b]">
          BIST Bhopal — Satellite-Referenced 3D Quadrangle Preview
        </span>
        <div className="flex items-center gap-3 font-typewriter text-[11px] uppercase tracking-wider shrink-0">
          <Link href="/contribute" className="text-[#4a6a8a] hover:underline inline-flex items-center gap-1">
            <Upload className="w-3 h-3" />
            <span>Add Photo</span>
          </Link>
          <Link
            href="/campus"
            className="text-[#b5412f] hover:underline inline-flex items-center gap-1"
          >
            <Compass className="w-3 h-3" />
            <span>Full 3D Walk ({hotspots.length}) →</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
