import Link from "next/link";
import { Camera, MapPin, ExternalLink, PlusCircle, Sparkles } from "lucide-react";
import { MemoryRecord } from "@/types/domain";
import { BIST_INSTITUTION } from "@/lib/bist-defaults";

export function CampusMediaShowcase({
  memories,
  title = "Snapshots Across BIST Bhopal",
}: {
  memories: MemoryRecord[];
  title?: string;
}) {
  const realPhotos = memories.flatMap((m) =>
    m.media
      .filter((item) => item.media_type === "photo" && item.public_url)
      .map((item) => ({
        ...item,
        memoryId: m.id,
        memoryTitle: m.title,
        semesterNumber: m.semester_number,
        locationName: m.location_name,
      }))
  );

  const realVideos = memories.flatMap((m) =>
    m.media
      .filter((item) => item.media_type === "video" && item.public_url)
      .map((item) => ({
        ...item,
        memoryId: m.id,
        memoryTitle: m.title,
        semesterNumber: m.semester_number,
        locationName: m.location_name,
      }))
  );

  return (
    <section className="space-y-6 pt-6 border-t border-[#d9ceba]">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-typewriter text-xs uppercase tracking-[0.15em] text-[#b5412f]">
            Real Batch Polaroids &amp; Clips
          </p>
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#23201b] mt-1">
            {title}
          </h2>
          <p className="text-sm text-[#5c554a] mt-1 max-w-2xl">
            Every photograph and clip here comes directly from BIST students —
            moderated and preserved by semester and campus spot.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href={BIST_INSTITUTION.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#c0b199] bg-[#fffdf8] text-xs font-medium text-[#23201b] hover:bg-[#e9dfcb]"
          >
            <MapPin className="w-3.5 h-3.5 text-[#b5412f]" />
            <span>BIST on Google Maps</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          <Link
            href="/contribute"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#b5412f] text-[#faf6ee] text-xs font-medium hover:bg-[#963324]"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Add a Memory</span>
          </Link>
        </div>
      </div>

      {/* Real Uploaded Videos */}
      {realVideos.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {realVideos.map((vid) => (
            <div key={vid.id} className="photo-frame rounded-sm space-y-2">
              <div className="aspect-video w-full bg-[#17140f] overflow-hidden rounded-sm">
                <video
                  controls
                  preload="metadata"
                  src={vid.public_url!}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex items-center justify-between gap-2 px-1">
                <Link
                  href={`/memories/${vid.memoryId}`}
                  className="font-editorial text-lg font-semibold text-[#23201b] hover:text-[#b5412f]"
                >
                  {vid.memoryTitle}
                </Link>
                <span className="font-typewriter text-[11px] text-[#5c554a]">
                  Sem {vid.semesterNumber}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Real Uploaded Photos or Warm Empty Invitation */}
      {realPhotos.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {realPhotos.map((photo) => (
            <Link
              key={photo.id}
              href={`/memories/${photo.memoryId}`}
              className="photo-frame rounded-sm group block"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#e9dfcb]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.public_url!}
                  alt={photo.alt_text || photo.caption || photo.memoryTitle}
                  loading="lazy"
                  className="w-full h-full object-cover film-grade group-hover:scale-[1.02] transition-transform duration-300"
                />
              </div>
              <div className="pt-2.5 flex items-center justify-between gap-2">
                <p className="font-handwritten text-lg text-[#23201b] leading-tight">
                  {photo.caption || photo.memoryTitle}
                </p>
                <span className="font-typewriter text-[11px] text-[#766d60] shrink-0">
                  Sem {photo.semesterNumber}
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="scrapbook-card rounded-lg p-8 sm:p-10 text-center max-w-2xl mx-auto">
          <div className="w-12 h-12 rounded-full bg-[#f7edd9] text-[#b5412f] flex items-center justify-center mx-auto mb-3">
            <Camera className="w-5 h-5" />
          </div>
          <p className="font-typewriter text-[11px] uppercase tracking-[0.16em] text-[#b5412f] inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Open Polaroid Frame</span>
          </p>
          <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-[#23201b] mt-2">
            Your story begins here. Add the first memory from this place.
          </h3>
          <p className="text-sm text-[#5c554a] mt-2 max-w-md mx-auto leading-relaxed">
            No fabricated stock photos live here — only real moments shared by
            your batchmates at BIST Bhopal.
          </p>
          <div className="mt-5">
            <Link
              href="/contribute"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#b5412f] text-[#faf6ee] text-sm font-medium hover:bg-[#963324] transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add First Batch Photo</span>
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
