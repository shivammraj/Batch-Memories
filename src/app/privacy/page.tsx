import type { Metadata } from "next";
import { SectionHeader } from "@/components/ui/EditorialPrimitives";
import { TakedownFormClient } from "@/components/privacy/TakedownFormClient";

export const metadata: Metadata = {
  title: "Privacy, Anonymity & Takedowns",
  description:
    "How Once Upon Our Batch handles consent, anonymity limits, EXIF/data protection, and instant takedown requests.",
};

export default function PrivacyPage() {
  return (
    <div className="archival-grain min-h-screen py-10 sm:py-14">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <SectionHeader
          eyebrow="Consent & Data Protection"
          title="Privacy, Anonymity & Takedowns"
          description="This archive sets robots noindex, avoids third-party ad trackers, separates pending private uploads from public media, and honours takedown requests."
        />

        <div className="scrapbook-card rounded-lg p-6 sm:p-8 space-y-4 text-sm text-[#5c554a] leading-relaxed">
          <h2 className="font-editorial text-2xl font-semibold text-[#23201b]">
            Honest Disclosure on Anonymity
          </h2>
          <p>
            When you publish anonymously, your name and profile ID are never
            copied into the public <code>memories</code> or{" "}
            <code>audio_memories</code> tables and are hidden in all user-facing
            interfaces. In the private <code>submissions</code> moderation
            table, an internal submitter ID is retained solely so you can manage
            your submissions and moderators can act on abuse or legal takedowns.
          </p>
          <p>
            For the <strong>Semester Vibe Machine</strong>, ballot eligibility
            (<code>poll_eligibility</code>) is stored separately from anonymous
            choices (<code>anonymous_ballots</code>) via a one-time hashed token
            (<code>ballot_tokens</code>) with no joinable voter-to-choice key.
          </p>
        </div>

        <TakedownFormClient />
      </div>
    </div>
  );
}
