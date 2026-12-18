import type { Metadata } from "next";
import Link from "next/link";
import { SectionHeader } from "@/components/ui/EditorialPrimitives";

export const metadata: Metadata = {
  title: "Community & Dignity Guidelines",
  description:
    "Consent, faculty dignity, attendance safety, and moderation rules for Once Upon Our Batch.",
};

export default function GuidelinesPage() {
  return (
    <div className="archival-grain min-h-screen py-10 sm:py-14">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <SectionHeader
          eyebrow="Moderation & Safety"
          title="Community & Faculty Dignity Guidelines"
          description="Every submission is reviewed by batch moderators before publication. These rules protect students, friends, and faculty."
        />

        <div className="space-y-6">
          <section className="scrapbook-card rounded-lg p-6 sm:p-8 space-y-3">
            <h2 className="font-editorial text-2xl font-semibold text-[#23201b]">
              1. Consent Before Publication
            </h2>
            <p className="text-sm text-[#5c554a] leading-relaxed">
              Photos and videos showing identifiable faces require explicit
              confirmation from the uploader that everyone depicted agreed to
              publication. Any depicted student or faculty member may request
              immediate hiding and removal via the{" "}
              <Link href="/privacy" className="underline text-[#b5412f]">
                Takedown Form
              </Link>
              .
            </p>
          </section>

          <section className="scrapbook-card rounded-lg p-6 sm:p-8 space-y-3">
            <h2 className="font-editorial text-2xl font-semibold text-[#23201b]">
              2. Faculty Memories &amp; Respect
            </h2>
            <p className="text-sm text-[#5c554a] leading-relaxed">
              Share gratitude, memorable teaching styles, and lighthearted
              classroom stories you would comfortably say directly to the
              faculty member. Mocking accents, appearance, personal life, or
              grading disputes is not permitted. Iconic lines are attributed as{" "}
              <em>&ldquo;remembered as&rdquo;</em> rather than verified verbatim quotes.
            </p>
          </section>

          <section className="scrapbook-card rounded-lg p-6 sm:p-8 space-y-3">
            <h2 className="font-editorial text-2xl font-semibold text-[#23201b]">
              3. Attendance, Backbench &amp; Privacy Boundaries
            </h2>
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#5c554a]">
              <li>
                Backbench humour should focus on shared situations, never
                targeting appearance, marks, background, caste, religion, region,
                or gender.
              </li>
              <li>
                Attendance &amp; bunking stories should avoid naming students
                alongside rule-breaking admissions that could create institutional
                issues; submit anonymously when in doubt.
              </li>
              <li>
                Never post phone numbers, residential addresses, roll-number sheets,
                or private ID documents.
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
