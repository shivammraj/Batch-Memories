"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  Compass,
  MapPin,
  RotateCcw,
  PlusCircle,
  Mic,
  Camera,
  Film,
  Layers,
  Play,
  Pause,
  Video,
  Download,
  Volume2,
  VolumeX,
  Sun,
  CloudRain,
  Sunset,
  Moon,
  ExternalLink,
  X,
  ChevronLeft,
  ChevronRight,
  Calendar,
} from "lucide-react";
import { AudioMemoryRecord, CampusHotspot, MemoryRecord } from "@/types/domain";
import {
  BIST_INSTITUTION,
  getLocationPoeticTitle,
} from "@/lib/bist-defaults";
import { SemesterDial } from "@/components/ui/SemesterDial";
import { CampusMediaShowcase } from "@/components/campus/CampusMediaShowcase";
import type { CampusVibeMode } from "@/components/campus/CampusWebGLScene";
import { campusAmbientAudio } from "@/lib/ambient-audio";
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
        Initializing 3D Campus Viewport...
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

const VIBE_THEMES: Array<{
  id: CampusVibeMode;
  label: string;
  caption: string;
  icon: typeof Sun;
}> = [
  { id: "morning", label: "Morning 8:45 AM", caption: "Buses arriving off Kokta Bypass", icon: Sun },
  { id: "monsoon", label: "Monsoon Haze", caption: "Odd semester clouds over fields", icon: CloudRain },
  { id: "golden-hour", label: "Golden Hour", caption: "5:15 PM after practicals", icon: Sunset },
  { id: "night-lamp", label: "After-Dark Lamp", caption: "Quiet courtyard lanterns", icon: Moon },
];

export function CampusExplorerClient({
  campusGlbUrl,
  campusFallbackPhotoUrl,
  hotspots,
  memories,
  audioMemories,
  initialLocationSlug,
  initialSemester,
}: {
  campusGlbUrl: string | null;
  campusFallbackPhotoUrl: string | null;
  hotspots: CampusHotspot[];
  memories: MemoryRecord[];
  audioMemories: AudioMemoryRecord[];
  initialLocationSlug?: string | null;
  initialSemester?: number | "all";
}) {
  const initialSpot =
    (initialLocationSlug
      ? hotspots.find((h) => h.slug === initialLocationSlug)
      : null) ??
    hotspots[0] ??
    null;

  const [selectedHotspot, setSelectedHotspot] = useState<CampusHotspot | null>(
    initialSpot
  );
  const [semesterFilter, setSemesterFilter] = useState<number | "all">(
    initialSemester ?? "all"
  );
  const [vibe, setVibe] = useState<CampusVibeMode>("morning");
  const [guidedTourActive, setGuidedTourActive] = useState(false);
  const [flythroughActive, setFlythroughActive] = useState(false);
  const [flythroughProgress, setFlythroughProgress] = useState(0);
  const [recordingVideo, setRecordingVideo] = useState(false);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);
  const [ambientOn, setAmbientOn] = useState(false);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [discoveryDismissed, setDiscoveryDismissed] = useState<Record<string, boolean>>({});

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);

  const webglSupported = useSyncExternalStore(
    () => () => {},
    () => detectWebGLSupport(),
    () => true
  );
  const [userViewMode, setUserViewMode] = useState<"3d" | "static" | null>(null);
  const viewMode: "3d" | "static" =
    userViewMode ?? (webglSupported ? "3d" : "static");
  const setViewMode = setUserViewMode;

  useEffect(() => {
    return () => {
      campusAmbientAudio.stop();
    };
  }, []);

  function toggleAmbient() {
    if (ambientOn) {
      campusAmbientAudio.stop();
      setAmbientOn(false);
    } else {
      campusAmbientAudio.start();
      setAmbientOn(true);
    }
  }

  function start3DFlythrough(alsoRecord = false) {
    setGuidedTourActive(false);
    setViewMode("3d");
    setFlythroughProgress(0);
    setFlythroughActive(true);

    if (alsoRecord && canvasRef.current && typeof MediaRecorder !== "undefined") {
      try {
        const stream = canvasRef.current.captureStream(30);
        const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
          ? "video/webm;codecs=vp9"
          : "video/webm";
        const recorder = new MediaRecorder(stream, { mimeType: mime });
        const chunks: BlobPart[] = [];
        recorder.ondataavailable = (ev) => {
          if (ev.data.size > 0) chunks.push(ev.data);
        };
        recorder.onstop = () => {
          const blob = new Blob(chunks, { type: "video/webm" });
          setRecordedVideoUrl(URL.createObjectURL(blob));
          setRecordingVideo(false);
        };
        recorderRef.current = recorder;
        recorder.start();
        setRecordingVideo(true);
      } catch {
        setRecordingVideo(false);
      }
    }
  }

  function stop3DFlythrough() {
    setFlythroughActive(false);
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
  }

  // Guided Tour timer
  useEffect(() => {
    if (!guidedTourActive || hotspots.length === 0) return;
    const timer = window.setInterval(() => {
      setSelectedHotspot((prev) => {
        const idx = prev ? hotspots.findIndex((h) => h.id === prev.id) : -1;
        const nextIdx = (idx + 1) % hotspots.length;
        return hotspots[nextIdx];
      });
    }, 4500);
    return () => window.clearInterval(timer);
  }, [guidedTourActive, hotspots]);

  // Keyboard shortcuts: [ and ] cycle hotspots, M toggles 2D/3D
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === "]" && hotspots.length > 0) {
        setGuidedTourActive(false);
        setFlythroughActive(false);
        setSelectedHotspot((prev) => {
          const idx = prev ? hotspots.findIndex((h) => h.id === prev.id) : -1;
          return hotspots[(idx + 1) % hotspots.length];
        });
      } else if (e.key === "[" && hotspots.length > 0) {
        setGuidedTourActive(false);
        setFlythroughActive(false);
        setSelectedHotspot((prev) => {
          const idx = prev ? hotspots.findIndex((h) => h.id === prev.id) : 0;
          return hotspots[(idx - 1 + hotspots.length) % hotspots.length];
        });
      } else if (e.key.toLowerCase() === "m") {
        setUserViewMode((cur) =>
          (cur ?? (webglSupported ? "3d" : "static")) === "3d" ? "static" : "3d"
        );
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [hotspots, webglSupported]);

  // Sync deep-link URL query (?loc=&sem=) without reload
  useEffect(() => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (selectedHotspot) {
      url.searchParams.set("loc", selectedHotspot.slug);
    } else {
      url.searchParams.delete("loc");
    }
    if (semesterFilter === "all") {
      url.searchParams.delete("sem");
    } else {
      url.searchParams.set("sem", String(semesterFilter));
    }
    window.history.replaceState({}, "", url.toString());
  }, [selectedHotspot, semesterFilter]);

  const semesterMemories = useMemo(() => {
    if (semesterFilter === "all") return memories;
    return memories.filter((m) => m.semester_number === semesterFilter);
  }, [memories, semesterFilter]);

  const semesterAudio = useMemo(() => {
    if (semesterFilter === "all") return audioMemories;
    return audioMemories.filter((a) => a.semester_number === semesterFilter);
  }, [audioMemories, semesterFilter]);

  const memoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const spot of hotspots) {
      counts[spot.id] = 0;
    }
    for (const mem of semesterMemories) {
      if (mem.location_id && mem.location_id in counts) {
        counts[mem.location_id] += 1;
      } else if (mem.location_name) {
        const byName = hotspots.find((s) => s.name === mem.location_name);
        if (byName) counts[byName.id] += 1;
      }
    }
    for (const aud of semesterAudio) {
      if (aud.location_id) {
        counts[aud.location_id] = (counts[aud.location_id] ?? 0) + 1;
      }
    }
    return counts;
  }, [hotspots, semesterMemories, semesterAudio]);

  const activeLocationMemories = useMemo(() => {
    if (!selectedHotspot) return [];
    return semesterMemories.filter(
      (m) =>
        m.location_id === selectedHotspot.id ||
        (m.location_name != null && m.location_name === selectedHotspot.name)
    );
  }, [semesterMemories, selectedHotspot]);

  const activeLocationAudio = useMemo(() => {
    if (!selectedHotspot) return [];
    return semesterAudio.filter((a) => a.location_id === selectedHotspot.id);
  }, [semesterAudio, selectedHotspot]);

  return (
    <div className="archival-grain min-h-screen pb-16">
      {/* Top Info & Mode Switcher */}
      <div className="border-b border-[#d9ceba] bg-[#faf6ee]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="font-typewriter text-xs uppercase tracking-[0.15em] text-[#b5412f]">
              3D Campus Memory Walk • {BIST_INSTITUTION.shortName} •{" "}
              {BIST_INSTITUTION.coordinates.lat.toFixed(4)}° N,{" "}
              {BIST_INSTITUTION.coordinates.lng.toFixed(4)}° E
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#23201b] mt-1">
              Walk the BIST Bhopal Campus
            </h1>
            <p className="text-sm text-[#5c554a] mt-1.5 max-w-2xl">
              {BIST_INSTITUTION.campusAddress}. Architectural greybox massing
              aligned with the Google Maps campus layout — launch a{" "}
              <strong>3D Video Flythrough</strong>, switch campus vibes, or tap
              any courtyard hotspot.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {!flythroughActive ? (
              <>
                <button
                  type="button"
                  onClick={() => start3DFlythrough(false)}
                  disabled={!webglSupported}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-md bg-[#b5412f] text-[#f3ebdd] text-xs font-medium hover:bg-[#963324] disabled:opacity-45"
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>Play 3D Video Tour</span>
                </button>
                <button
                  type="button"
                  onClick={() => start3DFlythrough(true)}
                  disabled={!webglSupported}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-md border border-[#b5412f]/50 bg-[#fffdf8] text-[#b5412f] text-xs font-medium hover:bg-[#f5e6e2] disabled:opacity-45"
                >
                  <Film className="w-3.5 h-3.5" />
                  <span>Record 3D Video</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={stop3DFlythrough}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-md bg-[#23201b] text-[#f3ebdd] text-xs font-medium"
              >
                <Pause className="w-3.5 h-3.5 text-[#f2d04b]" />
                <span>
                  {recordingVideo
                    ? `Recording 3D Video (${Math.round(flythroughProgress * 100)}%)`
                    : `Stop Flythrough (${Math.round(flythroughProgress * 100)}%)`}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setFlythroughActive(false);
                setGuidedTourActive((p) => !p);
              }}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-md text-xs font-medium border transition-colors",
                guidedTourActive
                  ? "bg-[#4e6b4a] text-[#f3ebdd] border-[#4e6b4a]"
                  : "bg-[#fffdf8] text-[#23201b] border-[#c0b199] hover:bg-[#e9dfcb]"
              )}
            >
              {guidedTourActive ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pause Stops</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>Cycle Stops</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={toggleAmbient}
              aria-pressed={ambientOn}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-md text-xs font-medium border transition-colors",
                ambientOn
                  ? "bg-[#4a6a8a] text-[#f3ebdd] border-[#4a6a8a]"
                  : "bg-[#fffdf8] text-[#5c554a] border-[#c0b199] hover:text-[#23201b]"
              )}
              title="Toggle gentle campus breeze ambience"
            >
              {ambientOn ? (
                <Volume2 className="w-3.5 h-3.5" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
              <span>Ambience</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode("3d")}
              disabled={!webglSupported}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-md text-xs font-medium border transition-colors",
                viewMode === "3d"
                  ? "bg-[#23201b] text-[#f3ebdd] border-[#23201b]"
                  : "bg-[#fffdf8] text-[#5c554a] border-[#c0b199] hover:text-[#23201b]"
              )}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>3D</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setFlythroughActive(false);
                setViewMode("static");
              }}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-md text-xs font-medium border transition-colors",
                viewMode === "static"
                  ? "bg-[#23201b] text-[#f3ebdd] border-[#23201b]"
                  : "bg-[#fffdf8] text-[#5c554a] border-[#c0b199] hover:text-[#23201b]"
              )}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>2D</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-5">
        {/* Campus Vibe + Semester Time Dial */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-6">
            <SemesterDial
              value={semesterFilter}
              onChange={setSemesterFilter}
              label="Semester Dial"
            />
          </div>

          <div className="lg:col-span-6 rounded-md border border-[#d9ceba] bg-[#fffdf8] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="font-typewriter text-[11px] uppercase tracking-wider text-[#b5412f]">
              Campus Vibe
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {VIBE_THEMES.map((item) => {
                const Icon = item.icon;
                const active = vibe === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setVibe(item.id)}
                    title={item.caption}
                    className={cn(
                      "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium transition-colors",
                      active
                        ? "bg-[#23201b] text-[#f3ebdd]"
                        : "bg-[#f3ebdd] text-[#5c554a] hover:bg-[#e9dfcb] hover:text-[#23201b]"
                    )}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Recorded 3D Video Download Banner */}
        {recordedVideoUrl && (
          <div className="rounded-md border border-[#4e6b4a] bg-[#e9dfcb] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-[#23201b]">
              <p className="font-semibold">3D Campus Flythrough Video Ready (.webm)</p>
              <p className="text-[#5c554a]">
                Captured live from your Three.js viewport ({vibe} lighting).
              </p>
            </div>
            <div className="flex items-center gap-3">
              <video
                src={recordedVideoUrl}
                controls
                className="h-14 rounded border border-[#c0b199]"
              />
              <a
                href={recordedVideoUrl}
                download={`bist-campus-3d-${vibe}.webm`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-[#4e6b4a] text-[#f3ebdd] text-xs font-medium"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Video</span>
              </a>
            </div>
          </div>
        )}

        {/* Hotspot Quick Pills */}
        <div
          className="flex items-center gap-2 overflow-x-auto pb-2"
          role="tablist"
          aria-label="Campus location hotspots"
        >
          <button
            type="button"
            onClick={() => {
              setGuidedTourActive(false);
              setFlythroughActive(false);
              setSelectedHotspot(null);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full border border-[#c0b199] bg-[#fffdf8] text-xs font-typewriter text-[#5c554a] hover:text-[#23201b] shrink-0"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Overview</span>
          </button>

          {hotspots.map((spot) => {
            const active = selectedHotspot?.id === spot.id;
            return (
              <button
                key={spot.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setGuidedTourActive(false);
                  setFlythroughActive(false);
                  setSelectedHotspot(spot);
                }}
                className={cn(
                  "px-3.5 py-1.5 min-h-[36px] rounded-full text-xs font-medium border transition-colors shrink-0",
                  active
                    ? "bg-[#b5412f] text-[#f3ebdd] border-[#b5412f]"
                    : "bg-[#fffdf8] text-[#23201b] border-[#d9ceba] hover:bg-[#e9dfcb]"
                )}
              >
                {spot.name}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* 3D Viewport / 2D Fallback */}
          <div className="lg:col-span-7 xl:col-span-8">
            <div className="relative h-[400px] sm:h-[500px] lg:h-[560px] w-full rounded-lg overflow-hidden border border-[#c0b199] bg-[#17140f] shadow-md">
              {viewMode === "3d" && webglSupported ? (
                <>
                  <CampusWebGLScene
                    campusGlbUrl={campusGlbUrl}
                    hotspots={hotspots}
                    selectedHotspot={selectedHotspot}
                    semesterFilter={semesterFilter}
                    vibe={vibe}
                    flythroughActive={flythroughActive}
                    hideOverlays={recordingVideo}
                    memoryCounts={memoryCounts}
                    onSelectHotspot={(spot) => {
                      setGuidedTourActive(false);
                      setFlythroughActive(false);
                      setSelectedHotspot(spot);
                    }}
                    onFallbackToStatic={() => setViewMode("static")}
                    onFlythroughProgress={setFlythroughProgress}
                    onFlythroughComplete={stop3DFlythrough}
                    onCanvasReady={(el) => {
                      canvasRef.current = el;
                    }}
                  />
                  <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 text-[11px] font-typewriter text-[#f3ebdd]/90">
                    <span className="px-2.5 py-1 rounded bg-[#17140f]/80 border border-[#3e3930]">
                      {campusGlbUrl
                        ? "Custom GLB Model Loaded"
                        : "Greybox Massing (Google Maps 23.2677° N, 77.5090° E)"}
                    </span>
                    <span className="px-2.5 py-1 rounded bg-[#17140f]/80 border border-[#3e3930]">
                      [ / ] stops • M toggle 2D
                    </span>
                  </div>
                </>
              ) : (
                <div className="w-full h-full bg-[#e9dfcb] p-6 overflow-y-auto flex flex-col justify-between">
                  {campusFallbackPhotoUrl ? (
                    <div className="mb-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={campusFallbackPhotoUrl}
                        alt="BIST Bhopal Campus Fallback"
                        className="w-full h-56 object-cover rounded border border-[#c0b199] film-grade"
                      />
                    </div>
                  ) : (
                    <div className="rounded border border-dashed border-[#c0b199] bg-[#fffdf8] p-5 text-center mb-4">
                      <p className="font-typewriter text-xs uppercase tracking-wider text-[#b5412f]">
                        2D Campus Directory Mode
                      </p>
                      <p className="font-editorial text-lg font-semibold text-[#23201b] mt-1">
                        {BIST_INSTITUTION.collegeName}
                      </p>
                      <p className="text-xs text-[#5c554a] mt-1">
                        Coordinates: {BIST_INSTITUTION.coordinates.lat}° N,{" "}
                        {BIST_INSTITUTION.coordinates.lng}° E
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {hotspots.map((spot) => (
                      <button
                        key={spot.id}
                        type="button"
                        onClick={() => setSelectedHotspot(spot)}
                        className={cn(
                          "text-left p-3.5 rounded-md border transition-colors",
                          selectedHotspot?.id === spot.id
                            ? "bg-[#23201b] text-[#f3ebdd] border-[#23201b]"
                            : "bg-[#fffdf8] text-[#23201b] border-[#d9ceba] hover:border-[#b5412f]"
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-medium text-sm">{spot.name}</p>
                          <span className="font-typewriter text-[11px] opacity-75">
                            {memoryCounts[spot.id] ?? 0}
                          </span>
                        </div>
                        <p className="text-xs opacity-75 mt-0.5">{spot.building_label}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Location Popover / Inspector Drawer */}
          <aside
            className="lg:col-span-5 xl:col-span-4 scrapbook-card rounded-lg p-6 space-y-5"
            aria-live="polite"
          >
            {selectedHotspot ? (
              <>
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-typewriter text-[11px] uppercase tracking-wider px-2 py-0.5 rounded bg-[#e9dfcb] text-[#b5412f]">
                      {selectedHotspot.building_label}
                    </span>
                    <span className="font-typewriter text-[10px] uppercase px-2 py-0.5 rounded border border-[#c0b199] text-[#5c554a]">
                      {selectedHotspot.is_verified ||
                      selectedHotspot.verification_status === "verified"
                        ? "Verified Location"
                        : "Candidate Spot"}
                    </span>
                  </div>

                  <p className="font-editorial italic text-sm text-[#b5412f] mt-1">
                    &ldquo;
                    {getLocationPoeticTitle(
                      selectedHotspot.slug,
                      selectedHotspot.category
                    )}
                    &rdquo;
                  </p>
                  <h2 className="font-editorial text-2xl font-semibold text-[#23201b] mt-1">
                    {selectedHotspot.name}
                  </h2>
                  <p className="text-sm text-[#5c554a] mt-2 leading-relaxed">
                    {selectedHotspot.description}
                  </p>
                </div>

                {/* Dismissible Memory Discovery Whisper */}
                {activeLocationMemories.length > 0 &&
                  !discoveryDismissed[selectedHotspot.id] && (
                    <div className="rounded-md bg-[#f7edd9] border border-[#f2d04b]/70 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs text-[#23201b]">
                      <span>
                        ✨{" "}
                        {activeLocationMemories.length === 1
                          ? "Someone saved a moment here."
                          : `${activeLocationMemories.length} memories from this place. Remember this day?`}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDiscoveryDismissed((prev) => ({
                            ...prev,
                            [selectedHotspot.id]: true,
                          }))
                        }
                        className="p-1 rounded hover:bg-[#e9dfcb] text-[#5c554a]"
                        aria-label="Dismiss discovery hint"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                {selectedHotspot.reference_photo_url ? (
                  <div className="photo-frame rounded-sm">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={selectedHotspot.reference_photo_url}
                      alt={selectedHotspot.name}
                      className="w-full h-40 object-cover film-grade"
                    />
                  </div>
                ) : null}

                <div className="pt-3 border-t border-[#e9dfcb] space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-typewriter text-xs uppercase tracking-wider text-[#23201b]">
                      Connected Items (
                      {activeLocationMemories.length + activeLocationAudio.length})
                    </h3>
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/memories${
                          semesterFilter !== "all"
                            ? `?semester=${semesterFilter}`
                            : ""
                        }`}
                        className="text-xs text-[#5c554a] hover:text-[#23201b] hover:underline"
                      >
                        View All
                      </Link>
                      <Link
                        href={`/contribute?location=${encodeURIComponent(
                          selectedHotspot.id
                        )}${semesterFilter !== "all" ? `&semester=${semesterFilter}` : ""}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#b5412f] hover:underline"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        <span>Add Memory</span>
                      </Link>
                    </div>
                  </div>

                  {activeLocationMemories.length === 0 &&
                  activeLocationAudio.length === 0 ? (
                    <div className="p-4 rounded-md bg-[#faf6ee] border border-dashed border-[#c0b199] text-xs text-[#5c554a] space-y-2">
                      <p>
                        Nothing has been saved here yet. Maybe your memory
                        belongs here.
                      </p>
                      <Link
                        href={`/contribute?location=${encodeURIComponent(
                          selectedHotspot.id
                        )}${semesterFilter !== "all" ? `&semester=${semesterFilter}` : ""}`}
                        className="inline-flex items-center gap-1.5 text-[#b5412f] font-medium hover:underline"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span>Attach the first real memory here →</span>
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                      {activeLocationMemories.map((mem, idx) => {
                        const hasPhoto = mem.media.some(
                          (m) => m.media_type === "photo"
                        );
                        const hasVideo = mem.media.some(
                          (m) => m.media_type === "video"
                        );
                        return (
                          <button
                            key={mem.id}
                            type="button"
                            onClick={() => setViewerIndex(idx)}
                            className="w-full text-left block p-3 rounded-md border border-[#d9ceba] bg-[#faf6ee] hover:border-[#b5412f] transition-colors"
                          >
                            <div className="flex items-center justify-between gap-2 text-[11px] font-typewriter text-[#766d60]">
                              <span>Sem {mem.semester_number}</span>
                              <span className="inline-flex items-center gap-1.5">
                                {hasPhoto ? <Camera className="w-3 h-3" /> : null}
                                {hasVideo ? <Film className="w-3 h-3" /> : null}
                              </span>
                            </div>
                            <p className="font-editorial text-base font-semibold text-[#23201b] mt-1">
                              {mem.title}
                            </p>
                            <p className="text-xs text-[#5c554a] mt-0.5 line-clamp-2">
                              {mem.story}
                            </p>
                          </button>
                        );
                      })}

                      {activeLocationAudio.map((aud) => (
                        <Link
                          key={aud.id}
                          href="/voices"
                          className="block p-3 rounded-md border border-[#d9ceba] bg-[#e9dfcb]/50 hover:border-[#4e6b4a] transition-colors"
                        >
                          <div className="flex items-center gap-1.5 text-[11px] font-typewriter text-[#4e6b4a]">
                            <Mic className="w-3 h-3" />
                            <span>Audio • Sem {aud.semester_number}</span>
                          </div>
                          <p className="font-editorial text-base font-semibold text-[#23201b] mt-1">
                            {aud.title}
                          </p>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-[#e9dfcb] flex items-center justify-between text-[11px] font-typewriter text-[#766d60]">
                  <span>Map Ref: {BIST_INSTITUTION.coordinates.plusCode}</span>
                  <a
                    href={BIST_INSTITUTION.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#4a6a8a] hover:underline"
                  >
                    <span>Satellite</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </>
            ) : (
              <div className="space-y-3">
                <p className="font-typewriter text-xs uppercase tracking-wider text-[#b5412f]">
                  Campus Overview
                </p>
                <h2 className="font-editorial text-2xl font-semibold text-[#23201b]">
                  {BIST_INSTITUTION.shortName}
                </h2>
                <p className="text-sm text-[#5c554a] leading-relaxed">
                  Click any hotspot pin on the canvas, launch the 3D Video Tour,
                  or switch vibes above to explore the Kokta campus across eight
                  semesters.
                </p>
              </div>
            )}
          </aside>
        </div>

        {/* Campus Photos & Videos Showcase */}
        <CampusMediaShowcase memories={semesterMemories} />
      </div>

      {/* Location Memory Viewer Modal (Prev/Next) */}
      {viewerIndex !== null && activeLocationMemories[viewerIndex] && (
        <div
          className="fixed inset-0 z-50 bg-[#17140f]/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Campus Memory Viewer"
        >
          {(() => {
            const mem = activeLocationMemories[viewerIndex];
            const firstPhoto = mem.media.find(
              (m) => m.media_type === "photo" && m.public_url
            );
            const firstVideo = mem.media.find(
              (m) => m.media_type === "video" && m.public_url
            );
            return (
              <div className="scrapbook-card max-w-2xl w-full rounded-lg overflow-hidden max-h-[90vh] flex flex-col">
                <div className="px-5 py-3.5 border-b border-[#d9ceba] bg-[#faf6ee] flex items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 font-typewriter text-xs text-[#5c554a]">
                    <span className="px-2 py-0.5 rounded bg-[#23201b] text-[#faf6ee]">
                      Sem {mem.semester_number}
                    </span>
                    {selectedHotspot && (
                      <span>{selectedHotspot.name}</span>
                    )}
                    {mem.event_date && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {mem.event_date}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setViewerIndex(null)}
                    className="p-1.5 rounded-md hover:bg-[#e9dfcb] text-[#23201b]"
                    aria-label="Close memory viewer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
                  {firstPhoto?.public_url && (
                    <div className="photo-frame rounded-sm">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={firstPhoto.public_url}
                        alt={firstPhoto.alt_text || mem.title}
                        className="w-full max-h-72 object-cover film-grade"
                      />
                    </div>
                  )}
                  {firstVideo?.public_url && (
                    <video
                      controls
                      preload="metadata"
                      src={firstVideo.public_url}
                      className="w-full max-h-72 rounded bg-[#17140f]"
                    />
                  )}
                  <div>
                    <h3 className="font-editorial text-2xl font-semibold text-[#23201b]">
                      {mem.title}
                    </h3>
                    <p className="font-typewriter text-xs text-[#766d60] mt-1">
                      By{" "}
                      {mem.is_anonymous
                        ? "Anonymous Batchmate"
                        : mem.display_author_name || "BIST Student"}
                    </p>
                  </div>
                  <p className="text-sm sm:text-base text-[#3b362e] leading-relaxed whitespace-pre-line">
                    {mem.story}
                  </p>
                </div>

                <div className="px-5 py-3 border-t border-[#d9ceba] bg-[#faf6ee] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={viewerIndex <= 0}
                      onClick={() => setViewerIndex((i) => (i !== null ? Math.max(0, i - 1) : 0))}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-[#c0b199] bg-[#fffdf8] text-xs disabled:opacity-40"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Prev</span>
                    </button>
                    <button
                      type="button"
                      disabled={viewerIndex >= activeLocationMemories.length - 1}
                      onClick={() =>
                        setViewerIndex((i) =>
                          i !== null
                            ? Math.min(activeLocationMemories.length - 1, i + 1)
                            : 0
                        )
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-[#c0b199] bg-[#fffdf8] text-xs disabled:opacity-40"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <Link
                    href={`/memories/${mem.id}`}
                    className="text-xs font-medium text-[#b5412f] hover:underline"
                  >
                    Open Full Page →
                  </Link>
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}
