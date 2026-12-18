import { Suspense } from "react";
import type { Metadata } from "next";
import {
  checkLocalCampusAssets,
  getAdminSettings,
  getApprovedAudioMemories,
  getApprovedMemories,
  getCampusHotspots,
} from "@/lib/archive-service";
import { CampusExplorerClient } from "@/components/campus/CampusExplorerClient";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

export const metadata: Metadata = {
  title: "3D Campus Explorer",
  description:
    "Explore Bansal Institute of Science & Technology (BIST), Bhopal campus hotspots and the student memories attached to each place.",
};

async function CampusPageContent({
  searchParams,
}: {
  searchParams: Promise<{ loc?: string; sem?: string }>;
}) {
  const [params, hotspots, memories, audioMemories, settings] =
    await Promise.all([
      searchParams,
      getCampusHotspots(),
      getApprovedMemories(),
      getApprovedAudioMemories(),
      getAdminSettings(),
    ]);

  const localAssets = checkLocalCampusAssets();
  const campusGlbUrl = localAssets.localGlbPath ?? settings.campus_glb_url;
  const campusFallbackPhotoUrl =
    localAssets.localHeroPhotoPath ?? settings.campus_fallback_image_url;

  const parsedSem = params.sem ? Number.parseInt(params.sem, 10) : NaN;
  const initialSemester =
    Number.isFinite(parsedSem) && parsedSem >= 1 && parsedSem <= 8
      ? parsedSem
      : "all";

  return (
    <CampusExplorerClient
      campusGlbUrl={campusGlbUrl}
      campusFallbackPhotoUrl={campusFallbackPhotoUrl}
      hotspots={hotspots}
      memories={memories}
      audioMemories={audioMemories}
      initialLocationSlug={params.loc ?? null}
      initialSemester={initialSemester}
    />
  );
}

export default function CampusPage({
  searchParams,
}: {
  searchParams: Promise<{ loc?: string; sem?: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton rows={3} />}>
      <CampusPageContent searchParams={searchParams} />
    </Suspense>
  );
}
