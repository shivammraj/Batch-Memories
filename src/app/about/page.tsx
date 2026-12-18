import type { Metadata } from "next";
import Link from "next/link";
import { BIST_INSTITUTION } from "@/lib/bist-defaults";
import { SectionHeader } from "@/components/ui/EditorialPrimitives";

export const metadata: Metadata = {
  title: "About This Archive",
  description:
    "Why Once Upon Our Batch exists, verified BIST Bhopal institutional facts, and archive principles.",
};

export default function AboutPage() {
  return (
    <div className="archival-grain min-h-screen py-10 sm:py-14">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <SectionHeader
          eyebrow="Batch Archive • Provenance & Intent"
          title="About Once Upon Our Batch"
          description="A private-by-default, batch-owned documentary archive for Bansal Institute of Science & Technology (BIST), Bhopal."
        />

        <div className="scrapbook-card rounded-lg p-6 sm:p-8 space-y-6 text-sm sm:text-base text-[#23201b] leading-relaxed">
          <h2 className="font-editorial text-2xl font-semibold">
            Why We Built This
          </h2>
          <p className="text-[#5c554a]">
            Four years of engineering college dissolve quickly into scattered
            phone galleries and expiring chat threads. Rather than building a
            marketing site or a generic template, this archive is designed like
            opening a friend&rsquo;s practical file — honest, warm, chronological,
            and owned by the batch.
          </p>

          <h2 className="font-editorial text-2xl font-semibold pt-2">
            Verified Institutional Context (BIST Bhopal)
          </h2>
          <ul className="list-disc pl-5 space-y-2 text-[#5c554a]">
            <li>
              <strong>Bansal Institute of Science &amp; Technology (BIST)</strong>,
              Bhopal was established in <strong>{BIST_INSTITUTION.establishedYear}</strong>.
            </li>
            <li>
              <strong>Bansalotsav</strong> is the annual four-day technical,
              sports, and cultural fest across Bansal Group of Institutes.
            </li>
            <li>
              Campus layout details, building labels, and subject schemes are
              kept in <code>candidate</code> status until confirmed against
              official BIST plans, Civil Engineering&rsquo;s INSPIRE campus
              miniature, or RGPV scheme documents uploaded by batch admins.
            </li>
          </ul>

          <h2 className="font-editorial text-2xl font-semibold pt-2">
            Core Editorial Principles
          </h2>
          <ul className="list-disc pl-5 space-y-2 text-[#5c554a]">
            <li>No fabricated student memories, AI-generated student photos, or synthetic quotes.</li>
            <li>No popularity leaderboards, like counts, or ranking of students or faculty.</li>
            <li>Every photo, video, audio clip, and story enters pending moderation first.</li>
          </ul>

          <div className="pt-4 border-t border-[#e9dfcb] flex flex-wrap gap-3 text-xs font-typewriter">
            <Link href="/guidelines" className="underline text-[#b5412f]">
              Community &amp; Faculty Guidelines
            </Link>
            <Link href="/privacy" className="underline text-[#4a6a8a]">
              Privacy &amp; Takedown Request
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
