"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  Camera,
  CheckCircle2,
  FileText,
  Mic,
  Square,
  Upload,
  Award,
  Columns2,
  ShieldCheck,
  AlertCircle,
  UserPlus,
} from "lucide-react";
import {
  ACHIEVEMENT_CATEGORIES,
  BATCH_YEAR_OPTIONS,
  BIST_BRANCHES,
  BIST_INSTITUTION,
  MEMORY_CATEGORY_META,
  STUDENT_YEAR_OPTIONS,
} from "@/lib/bist-defaults";
import {
  CampusHotspot,
  SemesterChapter,
  StudentBatchPass,
} from "@/types/domain";
import { cn } from "@/lib/utils";

type TabType = "memory" | "audio" | "then_vs_now" | "achievement" | "student_card";

export function ContributeClient({
  initialBatchPass,
  chapters,
  hotspots,
  initialType,
  initialSemester,
  initialCategory,
  initialLocationId,
}: {
  initialBatchPass: StudentBatchPass | null;
  chapters: SemesterChapter[];
  hotspots: CampusHotspot[];
  initialType?: TabType;
  initialSemester?: number;
  initialCategory?: string;
  initialLocationId?: string;
}) {
  const [tab, setTab] = useState<TabType>(initialType ?? "memory");
  const [semesterNumber, setSemesterNumber] = useState<number>(
    initialSemester && initialSemester >= 1 && initialSemester <= 8
      ? initialSemester
      : initialBatchPass?.semesterNumber ?? BIST_INSTITUTION.currentActiveSemester
  );
  const [locationId, setLocationId] = useState<string>(initialLocationId ?? "");
  const [category, setCategory] = useState<string>(
    initialCategory ?? "general"
  );
  const [achievementCategory, setAchievementCategory] =
    useState<string>("hackathon");

  // Student identity details (no sign-in required)
  const [displayAuthorName, setDisplayAuthorName] = useState(
    initialBatchPass?.fullName ?? ""
  );
  const [batchLabel, setBatchLabel] = useState(
    initialBatchPass?.batchLabel ?? "2025–2029"
  );
  const [studentYear, setStudentYear] = useState(
    initialBatchPass?.studentYear ?? "2nd Year"
  );
  const [studentBranch, setStudentBranch] = useState(
    initialBatchPass?.branch ?? BIST_BRANCHES[0]
  );
  const [rollNumber, setRollNumber] = useState(
    initialBatchPass?.rollNumber ?? ""
  );

  // Student Card ("About Me") fields
  const [nickname, setNickname] = useState("");
  const [favouriteSpot, setFavouriteSpot] = useState("");
  const [oneLineForBatch, setOneLineForBatch] = useState("");

  const [title, setTitle] = useState("");
  const [story, setStory] = useState("");
  const [tagsRaw, setTagsRaw] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(
    initialCategory === "moments-nobody-captured"
  );

  // Consent
  const [hasIdentifiableFaces, setHasIdentifiableFaces] = useState(false);
  const [faceConsentConfirmed, setFaceConsentConfirmed] = useState(false);
  const [audioConsentConfirmed, setAudioConsentConfirmed] = useState(false);

  // Files & Accessibility
  const [mediaKind, setMediaKind] = useState<"none" | "photo" | "video">("none");
  const [primaryFile, setPrimaryFile] = useState<File | null>(null);
  const [secondaryFile, setSecondaryFile] = useState<File | null>(null);
  const [altText, setAltText] = useState("");
  const [transcript, setTranscript] = useState("");
  const [thenLabel, setThenLabel] = useState("Semester I");
  const [nowLabel, setNowLabel] = useState("Semester VIII");
  const [draftRestored, setDraftRestored] = useState(false);

  // Audio recorder state
  const [audioTopic, setAudioTopic] = useState("A favourite classroom memory");
  const [recording, setRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedPreviewUrl, setRecordedPreviewUrl] = useState<string | null>(
    null
  );
  const [recordedSeconds, setRecordedSeconds] = useState<number>(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordIntervalRef = useRef<number | null>(null);

  // Achievement fields
  const [participantsDisplay, setParticipantsDisplay] = useState("");
  const [organizationOrEvent, setOrganizationOrEvent] = useState("");
  const [evidenceUrl, setEvidenceUrl] = useState("");

  // Submission status
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const effectiveAnonymous =
    tab === "student_card"
      ? false
      : category === "moments-nobody-captured"
      ? true
      : isAnonymous;

  const hasSavedDraft = useSyncExternalStore(
    (cb) => {
      window.addEventListener("storage", cb);
      return () => window.removeEventListener("storage", cb);
    },
    () => {
      try {
        const raw = localStorage.getItem("bist_draft_submission");
        if (!raw) return false;
        const parsed = JSON.parse(raw) as { title?: string; story?: string };
        return Boolean(parsed.title || parsed.story);
      } catch {
        return false;
      }
    },
    () => false
  );

  function restoreSavedDraft() {
    try {
      const saved = localStorage.getItem("bist_draft_submission");
      if (!saved) return;
      const parsed = JSON.parse(saved) as {
        title?: string;
        story?: string;
        tagsRaw?: string;
        altText?: string;
        transcript?: string;
      };
      if (parsed.title) setTitle(parsed.title);
      if (parsed.story) setStory(parsed.story);
      if (parsed.tagsRaw) setTagsRaw(parsed.tagsRaw);
      if (parsed.altText) setAltText(parsed.altText);
      if (parsed.transcript) setTranscript(parsed.transcript);
      setDraftRestored(true);
    } catch {
      // Ignore storage failures
    }
  }

  useEffect(() => {
    try {
      if (title || story || tagsRaw || altText || transcript) {
        localStorage.setItem(
          "bist_draft_submission",
          JSON.stringify({ title, story, tagsRaw, altText, transcript })
        );
      }
    } catch {
      // Ignore storage failures
    }
  }, [title, story, tagsRaw, altText, transcript]);

  async function startRecording() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      const startedAt = Date.now();

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (recordIntervalRef.current) {
          window.clearInterval(recordIntervalRef.current);
          recordIntervalRef.current = null;
        }
        const blob = new Blob(chunks, { type: "audio/webm" });
        setRecordedBlob(blob);
        setRecordedPreviewUrl(URL.createObjectURL(blob));
        setRecordedSeconds(
          Math.max(1, Math.round((Date.now() - startedAt) / 1000))
        );
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      setRecordedSeconds(0);
      recordIntervalRef.current = window.setInterval(() => {
        setRecordedSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setError(
        "Microphone permission was denied or unavailable. You can upload an audio file instead."
      );
    }
  }

  function stopRecording() {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  }

  async function uploadToPrivateBucketSigned(
    fileOrBlob: File | Blob,
    fileName: string
  ): Promise<string> {
    const formData = new FormData();
    formData.append("file", fileOrBlob, fileName);
    formData.append("fileName", fileName);

    const res = await fetch("/api/uploads/local", {
      method: "POST",
      body: formData,
    });
    const json = await res.json();
    if (!res.ok || !json.path) {
      throw new Error(json.error ?? "Could not save file to local storage.");
    }
    return json.path;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccessMsg(null);

    try {
      let storagePath: string | null = null;
      let secondaryStoragePath: string | null = null;
      let finalMediaType: "none" | "photo" | "video" | "audio" = "none";

      if (tab === "memory" && primaryFile && mediaKind !== "none") {
        storagePath = await uploadToPrivateBucketSigned(
          primaryFile,
          primaryFile.name
        );
        finalMediaType = mediaKind;
      } else if (tab === "student_card" && primaryFile) {
        storagePath = await uploadToPrivateBucketSigned(
          primaryFile,
          `card-${primaryFile.name}`
        );
        finalMediaType = "photo";
      } else if (tab === "then_vs_now") {
        if (!primaryFile || !secondaryFile) {
          setError("Please select both a 'Then' photo and a 'Now' photo.");
          setSubmitting(false);
          return;
        }
        storagePath = await uploadToPrivateBucketSigned(
          primaryFile,
          `then-${primaryFile.name}`
        );
        secondaryStoragePath = await uploadToPrivateBucketSigned(
          secondaryFile,
          `now-${secondaryFile.name}`
        );
        finalMediaType = "photo";
      } else if (tab === "audio") {
        if (recordedBlob) {
          storagePath = await uploadToPrivateBucketSigned(
            recordedBlob,
            "voice-memory.webm"
          );
        } else if (primaryFile) {
          storagePath = await uploadToPrivateBucketSigned(
            primaryFile,
            primaryFile.name
          );
        } else {
          setError("Please record an audio message or upload an audio file.");
          setSubmitting(false);
          return;
        }
        finalMediaType = "audio";
      }

      const tags = tagsRaw
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const finalTitle =
        tab === "student_card"
          ? displayAuthorName.trim() || title.trim()
          : title;

      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionType: tab,
          semesterNumber,
          locationId: locationId || null,
          category:
            tab === "achievement"
              ? achievementCategory
              : tab === "then_vs_now"
              ? "then-vs-now"
              : tab === "audio"
              ? "voices"
              : tab === "student_card"
              ? "student-card"
              : category,
          title: finalTitle,
          story,
          tags,
          eventDate: eventDate || null,
          displayAuthorName: effectiveAnonymous ? null : displayAuthorName,
          batchLabel,
          studentYear,
          studentBranch,
          rollNumber: rollNumber || null,
          nickname: nickname || null,
          favouriteSpot: favouriteSpot || null,
          oneLineForBatch: oneLineForBatch || null,
          isAnonymous: effectiveAnonymous,
          hasIdentifiableFaces,
          faceConsentConfirmed,
          mediaType: finalMediaType,
          storagePath,
          secondaryStoragePath,
          altText: altText.trim() || null,
          transcript: transcript.trim() || null,
          thenSemesterLabel: tab === "then_vs_now" ? thenLabel : null,
          nowSemesterLabel: tab === "then_vs_now" ? nowLabel : null,
          audioPromptTopic: tab === "audio" ? audioTopic : null,
          audioDurationSeconds:
            tab === "audio" && recordedSeconds > 0 ? recordedSeconds : null,
          audioConsentConfirmed: tab === "audio" ? audioConsentConfirmed : false,
          participantsDisplay:
            tab === "achievement" ? participantsDisplay : null,
          organizationOrEvent:
            tab === "achievement" ? organizationOrEvent : null,
          evidenceUrl: tab === "achievement" ? evidenceUrl : null,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Submission failed.");
        return;
      }

      // Also update student's Batch Pass cookie so the site stays personalised
      if (displayAuthorName.trim()) {
        fetch("/api/batch-pass", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fullName: displayAuthorName.trim(),
            batchLabel,
            studentYear,
            semesterNumber,
            branch: studentBranch,
            rollNumber,
            aboutMe: tab === "student_card" ? story.slice(0, 200) : "",
          }),
        }).catch(() => {});
      }

      setSuccessMsg(
        json.message ||
          "Submitted! Your entry is stored privately and awaiting moderator approval."
      );
      setTitle("");
      setStory("");
      setTagsRaw("");
      setAltText("");
      setTranscript("");
      setDraftRestored(false);
      try {
        localStorage.removeItem("bist_draft_submission");
      } catch {
        // ignore
      }
      setPrimaryFile(null);
      setSecondaryFile(null);
      setRecordedBlob(null);
      setRecordedPreviewUrl(null);
      setHasIdentifiableFaces(false);
      setFaceConsentConfirmed(false);
      setAudioConsentConfirmed(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not complete submission."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const selectedCatMeta =
    MEMORY_CATEGORY_META[category as keyof typeof MEMORY_CATEGORY_META];

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <p className="font-typewriter text-xs uppercase tracking-[0.15em] text-[#b5412f]">
          {BIST_INSTITUTION.shortName} • Open Student Submission Desk (No Login Needed)
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#23201b] mt-1">
          Add to Our Batch Archive
        </h1>
        <p className="text-sm text-[#5c554a] mt-2 leading-relaxed">
          Every BIST student can submit stories, photos, videos, voice notes,
          achievements, or a personal <strong>About Me / Batchmate Card</strong>{" "}
          without creating an account. Submissions enter private moderation
          before appearing publicly.
        </p>
        {hasSavedDraft && !draftRestored && !title && !story && (
          <div className="mt-3 px-3.5 py-2 rounded bg-[#e9dfcb] border border-[#c0b199] text-xs text-[#23201b] flex items-center justify-between gap-2">
            <span>You have an unsaved draft in this browser.</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={restoreSavedDraft}
                className="font-medium underline text-[#23201b]"
              >
                Restore draft
              </button>
              <button
                type="button"
                onClick={() => {
                  localStorage.removeItem("bist_draft_submission");
                  setDraftRestored(true);
                }}
                className="underline text-[#b5412f]"
              >
                Discard
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Submission Type Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {[
          { id: "memory" as const, label: "Story / Media", icon: FileText },
          { id: "student_card" as const, label: "About Me Card", icon: UserPlus },
          { id: "audio" as const, label: "Voice Note", icon: Mic },
          { id: "then_vs_now" as const, label: "Then vs Now", icon: Columns2 },
          { id: "achievement" as const, label: "Achievement", icon: Award },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setError(null);
                setSuccessMsg(null);
              }}
              className={cn(
                "p-3 rounded-md border text-left transition-colors flex items-center gap-2",
                active
                  ? "bg-[#23201b] text-[#f3ebdd] border-[#23201b]"
                  : "bg-[#fffdf8] text-[#23201b] border-[#d9ceba] hover:border-[#b5412f]"
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="text-xs font-medium leading-tight">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      <form
        onSubmit={handleSubmit}
        className="scrapbook-card rounded-lg p-6 sm:p-8 space-y-6"
      >
        {/* Student Identity: Batch, Year, Semester, Branch */}
        <div className="p-4 rounded-md bg-[#faf6ee] border border-[#d9ceba] space-y-3">
          <p className="font-typewriter text-[11px] uppercase tracking-wider text-[#b5412f]">
            Your Batch Details
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="sub-batch" className="block text-xs font-medium text-[#23201b] mb-1">
                Batch Years
              </label>
              <select
                id="sub-batch"
                value={batchLabel}
                onChange={(e) => setBatchLabel(e.target.value)}
                className="w-full px-3 py-2 rounded border border-[#c0b199] bg-[#fffdf8] text-sm"
              >
                {BATCH_YEAR_OPTIONS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="sub-year" className="block text-xs font-medium text-[#23201b] mb-1">
                Year
              </label>
              <select
                id="sub-year"
                value={studentYear}
                onChange={(e) => setStudentYear(e.target.value)}
                className="w-full px-3 py-2 rounded border border-[#c0b199] bg-[#fffdf8] text-sm"
              >
                {STUDENT_YEAR_OPTIONS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="sub-semester" className="block text-xs font-medium text-[#23201b] mb-1">
                Semester Chapter
              </label>
              <select
                id="sub-semester"
                value={semesterNumber}
                onChange={(e) => setSemesterNumber(Number(e.target.value))}
                className="w-full px-3 py-2 rounded border border-[#c0b199] bg-[#fffdf8] text-sm"
              >
                {chapters.map((ch) => (
                  <option key={ch.id} value={ch.semester_number}>
                    {ch.code} — {ch.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="sub-branch" className="block text-xs font-medium text-[#23201b] mb-1">
                Branch
              </label>
              <select
                id="sub-branch"
                value={studentBranch}
                onChange={(e) => setStudentBranch(e.target.value)}
                className="w-full px-3 py-2 rounded border border-[#c0b199] bg-[#fffdf8] text-sm"
              >
                {BIST_BRANCHES.map((br) => (
                  <option key={br} value={br}>
                    {br}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Location & Section */}
        {tab !== "student_card" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="sub-location" className="block text-xs font-medium text-[#23201b] mb-1">
                Campus Location (Optional)
              </label>
              <select
                id="sub-location"
                value={locationId}
                onChange={(e) => setLocationId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-md border border-[#c0b199] bg-[#fffdf8] text-sm"
              >
                <option value="">General / Not tied to one spot</option>
                {hotspots.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name}
                  </option>
                ))}
              </select>
            </div>

            {tab === "memory" && (
              <div>
                <label htmlFor="sub-category" className="block text-xs font-medium text-[#23201b] mb-1">
                  Scrapbook Section
                </label>
                <select
                  id="sub-category"
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    if (e.target.value === "moments-nobody-captured") {
                      setIsAnonymous(true);
                    }
                  }}
                  className="w-full px-3 py-2.5 rounded-md border border-[#c0b199] bg-[#fffdf8] text-sm"
                >
                  {Object.entries(MEMORY_CATEGORY_META)
                    .filter(([key]) => key !== "then-vs-now")
                    .map(([key, meta]) => (
                      <option key={key} value={key}>
                        {meta.label}
                      </option>
                    ))}
                </select>
              </div>
            )}
          </div>
        )}

        {tab === "memory" && selectedCatMeta?.guideline && (
          <p className="text-xs text-[#4e6b4a] bg-[#e9dfcb] px-3 py-2 rounded">
            {selectedCatMeta.guideline}
          </p>
        )}

        {/* Student Card Specific Fields */}
        {tab === "student_card" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="sc-name" className="block text-xs font-medium text-[#23201b] mb-1">
                  Your Full Name *
                </label>
                <input
                  id="sc-name"
                  type="text"
                  required
                  value={displayAuthorName}
                  onChange={(e) => setDisplayAuthorName(e.target.value)}
                  placeholder="Your name as known in the batch"
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#c0b199] bg-[#fffdf8] text-sm"
                />
              </div>
              <div>
                <label htmlFor="sc-nick" className="block text-xs font-medium text-[#23201b] mb-1">
                  Batch Nickname (Optional)
                </label>
                <input
                  id="sc-nick"
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="Optional nickname"
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#c0b199] bg-[#fffdf8] text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="sc-roll" className="block text-xs font-medium text-[#23201b] mb-1">
                  Roll / Enrollment No. (Optional)
                </label>
                <input
                  id="sc-roll"
                  type="text"
                  value={rollNumber}
                  onChange={(e) => setRollNumber(e.target.value)}
                  placeholder="Optional"
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#c0b199] bg-[#fffdf8] text-sm"
                />
              </div>
              <div>
                <label htmlFor="sc-spot" className="block text-xs font-medium text-[#23201b] mb-1">
                  Favourite BIST Spot (Optional)
                </label>
                <input
                  id="sc-spot"
                  type="text"
                  value={favouriteSpot}
                  onChange={(e) => setFavouriteSpot(e.target.value)}
                  placeholder="e.g., Canteen Table, Quadrangle Lawn, CS Lab"
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#c0b199] bg-[#fffdf8] text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="sc-line" className="block text-xs font-medium text-[#23201b] mb-1">
                One Line for Your Batchmates (Optional)
              </label>
              <input
                id="sc-line"
                type="text"
                value={oneLineForBatch}
                onChange={(e) => setOneLineForBatch(e.target.value)}
                placeholder="A short message your friends will remember you by"
                className="w-full px-3.5 py-2.5 rounded-md border border-[#c0b199] bg-[#fffdf8] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#23201b] mb-1">
                Your Photo (Optional)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setPrimaryFile(e.target.files?.[0] ?? null)}
                className="block w-full text-xs text-[#5c554a]"
              />
            </div>
          </div>
        )}

        {tab === "achievement" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ach-category" className="block text-xs font-medium text-[#23201b] mb-1">
                Achievement Category
              </label>
              <select
                id="ach-category"
                value={achievementCategory}
                onChange={(e) => setAchievementCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-md border border-[#c0b199] bg-[#fffdf8] text-sm"
              >
                {Object.entries(ACHIEVEMENT_CATEGORIES).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ach-participants" className="block text-xs font-medium text-[#23201b] mb-1">
                Student / Team Members
              </label>
              <input
                id="ach-participants"
                type="text"
                required
                value={participantsDisplay}
                onChange={(e) => setParticipantsDisplay(e.target.value)}
                placeholder="Names of contributors"
                className="w-full px-3 py-2.5 rounded-md border border-[#c0b199] bg-[#fffdf8] text-sm"
              />
            </div>
          </div>
        )}

        {/* Title (non-student_card) */}
        {tab !== "student_card" && (
          <div>
            <label htmlFor="sub-title" className="block text-xs font-medium text-[#23201b] mb-1">
              Title
            </label>
            <input
              id="sub-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                tab === "audio"
                  ? "Short title for your voice memory"
                  : "A clear, honest title for this memory"
              }
              className="w-full px-3.5 py-2.5 rounded-md border border-[#c0b199] bg-[#fffdf8] text-sm"
            />
          </div>
        )}

        {/* Story / About Me */}
        <div>
          <label htmlFor="sub-story" className="block text-xs font-medium text-[#23201b] mb-1">
            {tab === "student_card"
              ? "About Yourself (Interests, role in the friend group, college journey) *"
              : category === "moments-nobody-captured"
              ? BIST_INSTITUTION.momentsNobodyCapturedPrompt
              : "Story / Context"}
          </label>
          <textarea
            id="sub-story"
            required
            rows={4}
            value={story}
            onChange={(e) => setStory(e.target.value)}
            placeholder={
              tab === "student_card"
                ? "Tell your batchmates about yourself..."
                : "Write what happened in your own words..."
            }
            className="w-full px-3.5 py-2.5 rounded-md border border-[#c0b199] bg-[#fffdf8] text-sm leading-relaxed"
          />
        </div>

        {/* Media uploads per tab */}
        {tab === "memory" && (
          <div className="space-y-4 p-4 rounded-md bg-[#faf6ee] border border-[#d9ceba]">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-medium text-[#23201b]">
                Attach Media (Optional):
              </span>
              {(["none", "photo", "video"] as const).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => {
                    setMediaKind(kind);
                    if (kind === "none") {
                      setPrimaryFile(null);
                      setHasIdentifiableFaces(false);
                    }
                  }}
                  className={cn(
                    "px-3 py-1 rounded text-xs font-medium border",
                    mediaKind === kind
                      ? "bg-[#23201b] text-[#f3ebdd] border-[#23201b]"
                      : "bg-[#fffdf8] text-[#5c554a] border-[#c0b199]"
                  )}
                >
                  {kind === "none" ? "Text Only" : kind === "photo" ? "Photograph" : "Video"}
                </button>
              ))}
            </div>

            {mediaKind !== "none" && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-[#23201b] mb-1">
                    Select {mediaKind === "photo" ? "Image (JPG/PNG/WebP)" : "Video (MP4/WebM)"}
                  </label>
                  <input
                    type="file"
                    accept={mediaKind === "photo" ? "image/*" : "video/*"}
                    onChange={(e) => setPrimaryFile(e.target.files?.[0] ?? null)}
                    className="block w-full text-xs text-[#5c554a] file:mr-3 file:py-2 file:px-3 file:rounded file:border-0 file:bg-[#23201b] file:text-[#f3ebdd] file:text-xs"
                  />
                </div>
                {mediaKind === "photo" ? (
                  <div>
                    <label htmlFor="sub-alt" className="block text-xs font-medium text-[#23201b] mb-1">
                      Accessible Photo Description (Alt Text)
                    </label>
                    <input
                      id="sub-alt"
                      type="text"
                      value={altText}
                      onChange={(e) => setAltText(e.target.value)}
                      placeholder="Briefly describe what is shown in the photograph"
                      className="w-full px-3 py-2 rounded border border-[#c0b199] bg-[#fffdf8] text-xs"
                    />
                  </div>
                ) : (
                  <div>
                    <label htmlFor="sub-vid-transcript" className="block text-xs font-medium text-[#23201b] mb-1">
                      Video Captions / Transcript
                    </label>
                    <textarea
                      id="sub-vid-transcript"
                      rows={2}
                      value={transcript}
                      onChange={(e) => setTranscript(e.target.value)}
                      placeholder="What is said or happening in this clip (for accessibility)"
                      className="w-full px-3 py-2 rounded border border-[#c0b199] bg-[#fffdf8] text-xs"
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {tab === "then_vs_now" && (
          <div className="space-y-4 p-4 rounded-md bg-[#faf6ee] border border-[#d9ceba]">
            <p className="text-xs text-[#5c554a]">
              Upload two real photographs of the same BIST campus spot or batch
              group taken in different semesters.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-xs font-medium text-[#23201b]">
                  &ldquo;Then&rdquo; Semester Label
                </label>
                <input
                  type="text"
                  value={thenLabel}
                  onChange={(e) => setThenLabel(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-[#c0b199] bg-[#fffdf8] text-xs"
                />
                <input
                  type="file"
                  accept="image/*"
                  required
                  onChange={(e) => setPrimaryFile(e.target.files?.[0] ?? null)}
                  className="block w-full text-xs text-[#5c554a]"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-xs font-medium text-[#23201b]">
                  &ldquo;Now&rdquo; Semester Label
                </label>
                <input
                  type="text"
                  value={nowLabel}
                  onChange={(e) => setNowLabel(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-[#c0b199] bg-[#fffdf8] text-xs"
                />
                <input
                  type="file"
                  accept="image/*"
                  required
                  onChange={(e) => setSecondaryFile(e.target.files?.[0] ?? null)}
                  className="block w-full text-xs text-[#5c554a]"
                />
              </div>
            </div>
          </div>
        )}

        {tab === "audio" && (
          <div className="space-y-4 p-4 rounded-md bg-[#faf6ee] border border-[#d9ceba]">
            <div>
              <label htmlFor="audio-topic" className="block text-xs font-medium text-[#23201b] mb-1">
                Voice Prompt
              </label>
              <select
                id="audio-topic"
                value={audioTopic}
                onChange={(e) => setAudioTopic(e.target.value)}
                className="w-full px-3 py-2 rounded border border-[#c0b199] bg-[#fffdf8] text-sm"
              >
                <option value="A favourite classroom memory">A favourite classroom memory</option>
                <option value="A funny incident">A funny incident</option>
                <option value="A message to friends">A message to friends</option>
                <option value="Something I will miss">Something I will miss</option>
                <option value="A special semester memory">A special semester memory</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {!recording ? (
                <button
                  type="button"
                  onClick={startRecording}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-[#b5412f] text-[#f3ebdd] text-xs font-medium"
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>Record Voice Note</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopRecording}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-[#23201b] text-[#f3ebdd] text-xs font-medium"
                >
                  <Square className="w-3.5 h-3.5" />
                  <span>Stop Recording ({recordedSeconds}s)</span>
                </button>
              )}

              <span className="text-xs text-[#766d60]">or upload audio file:</span>
              <input
                type="file"
                accept="audio/*"
                onChange={(e) => {
                  const f = e.target.files?.[0] ?? null;
                  setPrimaryFile(f);
                  if (f) {
                    setRecordedBlob(null);
                    setRecordedPreviewUrl(URL.createObjectURL(f));
                  }
                }}
                className="text-xs text-[#5c554a]"
              />
            </div>

            {recordedPreviewUrl && (
              <audio controls src={recordedPreviewUrl} className="w-full" />
            )}

            <div>
              <label htmlFor="sub-aud-transcript" className="block text-xs font-medium text-[#23201b] mb-1">
                Audio Transcript (Recommended for Accessibility &amp; Search)
              </label>
              <textarea
                id="sub-aud-transcript"
                rows={2}
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder="Write a brief transcript of what is spoken in the voice note..."
                className="w-full px-3 py-2 rounded border border-[#c0b199] bg-[#fffdf8] text-xs"
              />
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[#23201b] pt-1">
              <input
                type="checkbox"
                required
                checked={audioConsentConfirmed}
                onChange={(e) => setAudioConsentConfirmed(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                I confirm this is a real voice recording (never AI-cloned) and
                all speakers heard have consented to archive publication.
              </span>
            </label>
          </div>
        )}

        {/* Face Consent Gate */}
        {((tab === "memory" && mediaKind !== "none") ||
          tab === "then_vs_now" ||
          (tab === "student_card" && Boolean(primaryFile))) && (
          <div className="p-4 rounded-md border border-[#b5412f]/40 bg-[#f5e6e2]/50 space-y-2.5">
            <label className="flex items-start gap-2.5 text-xs text-[#23201b] font-medium">
              <input
                type="checkbox"
                checked={hasIdentifiableFaces}
                onChange={(e) => setHasIdentifiableFaces(e.target.checked)}
                className="mt-0.5"
              />
              <span className="flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-[#b5412f]" />
                This photo or video contains identifiable faces of students or staff.
              </span>
            </label>

            {hasIdentifiableFaces && (
              <label className="flex items-start gap-2.5 text-xs text-[#23201b] pl-5">
                <input
                  type="checkbox"
                  required
                  checked={faceConsentConfirmed}
                  onChange={(e) => setFaceConsentConfirmed(e.target.checked)}
                  className="mt-0.5"
                />
                <span>
                  I explicitly confirm that everyone identifiable in this media
                  has agreed to publication in our batch archive.
                </span>
              </label>
            )}
          </div>
        )}

        {/* Optional Tags & Date */}
        {tab !== "student_card" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="sub-tags" className="block text-xs font-medium text-[#23201b] mb-1">
                Optional Tags (comma separated)
              </label>
              <input
                id="sub-tags"
                type="text"
                value={tagsRaw}
                onChange={(e) => setTagsRaw(e.target.value)}
                placeholder="canteen, lab-2, rain, exam-eve"
                className="w-full px-3.5 py-2.5 rounded-md border border-[#c0b199] bg-[#fffdf8] text-sm"
              />
            </div>

            <div>
              <label htmlFor="sub-date" className="block text-xs font-medium text-[#23201b] mb-1">
                Approximate Date (Optional)
              </label>
              <input
                id="sub-date"
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-md border border-[#c0b199] bg-[#fffdf8] text-sm"
              />
            </div>
          </div>
        )}

        {tab === "achievement" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ach-org" className="block text-xs font-medium text-[#23201b] mb-1">
                Event / Organization (Optional)
              </label>
              <input
                id="ach-org"
                type="text"
                value={organizationOrEvent}
                onChange={(e) => setOrganizationOrEvent(e.target.value)}
                placeholder="e.g., BGI Hackathon / Bansalotsav"
                className="w-full px-3.5 py-2.5 rounded-md border border-[#c0b199] bg-[#fffdf8] text-sm"
              />
            </div>
            <div>
              <label htmlFor="ach-link" className="block text-xs font-medium text-[#23201b] mb-1">
                Project / Proof Link (Optional)
              </label>
              <input
                id="ach-link"
                type="url"
                value={evidenceUrl}
                onChange={(e) => setEvidenceUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3.5 py-2.5 rounded-md border border-[#c0b199] bg-[#fffdf8] text-sm"
              />
            </div>
          </div>
        )}

        {tab !== "achievement" && tab !== "student_card" && (
          <div className="p-4 rounded-md bg-[#faf6ee] border border-[#d9ceba] space-y-3">
            <label className="flex items-center gap-2.5 text-xs font-medium text-[#23201b]">
              <input
                type="checkbox"
                disabled={category === "moments-nobody-captured"}
                checked={effectiveAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
              />
              <span>
                Publish anonymously{" "}
                {category === "moments-nobody-captured"
                  ? "(always anonymous on The Moments Nobody Captured wall)"
                  : "(your name will not appear publicly)"}
              </span>
            </label>

            {!effectiveAnonymous && (
              <div>
                <label htmlFor="sub-author" className="block text-xs font-medium text-[#23201b] mb-1">
                  Your Display Name
                </label>
                <input
                  id="sub-author"
                  type="text"
                  value={displayAuthorName}
                  onChange={(e) => setDisplayAuthorName(e.target.value)}
                  placeholder="Your name or nickname"
                  className="w-full px-3 py-2 rounded border border-[#c0b199] bg-[#fffdf8] text-sm"
                />
              </div>
            )}
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-[#e9dfcb]">
          <p className="text-xs text-[#766d60] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#4e6b4a]" />
            <span>Enters pending moderation before becoming public</span>
          </p>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-md bg-[#23201b] text-[#f3ebdd] text-sm font-medium hover:bg-[#b5412f] disabled:opacity-50 transition-colors"
          >
            <Upload className="w-4 h-4" />
            <span>{submitting ? "Submitting..." : "Submit for Moderation"}</span>
          </button>
        </div>

        {successMsg && (
          <div className="flex items-start gap-2 text-xs text-[#4e6b4a] bg-[#e9dfcb] px-4 py-3 rounded">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-2 text-xs text-[#b5412f] bg-[#f5e6e2] px-4 py-3 rounded">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
      </form>
    </div>
  );
}
