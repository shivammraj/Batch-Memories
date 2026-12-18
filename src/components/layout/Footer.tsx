import Link from "next/link";
import { BIST_INSTITUTION } from "@/lib/bist-defaults";

export function Footer() {
  return (
    <footer className="border-t border-[#ddd3c0] bg-[#ede6d6]/70 text-[#5a554a]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <p className="font-editorial text-lg font-semibold text-[#1c1b18]">
              {BIST_INSTITUTION.websiteName}
            </p>
            <p className="mt-1 text-sm text-[#5a554a] leading-relaxed">
              {BIST_INSTITUTION.collegeName}
              <br />
              {BIST_INSTITUTION.campusAddress}
            </p>
            <p className="mt-3 font-typewriter text-[11px] uppercase tracking-wider text-[#7b7466]">
              Four Years • Eight Semesters • One Batch
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="space-y-2">
              <p className="font-typewriter text-[11px] uppercase tracking-wider text-[#1c1b18]">
                Archive
              </p>
              <ul className="space-y-1.5">
                <li>
                  <Link href="/chapters" className="hover:text-[#a94432] transition-colors">
                    Eight Semesters
                  </Link>
                </li>
                <li>
                  <Link href="/campus" className="hover:text-[#a94432] transition-colors">
                    3D Campus Walk
                  </Link>
                </li>
                <li>
                  <Link href="/memories" className="hover:text-[#a94432] transition-colors">
                    Memory Archive
                  </Link>
                </li>
                <li>
                  <Link href="/voices" className="hover:text-[#a94432] transition-colors">
                    Voices of Our Batch
                  </Link>
                </li>
                <li>
                  <Link href="/seniors" className="hover:text-[#a94432] transition-colors">
                    Seniors &amp; Alumni
                  </Link>
                </li>
                <li>
                  <Link href="/batchmates" className="hover:text-[#a94432] transition-colors">
                    Batchmates &amp; Pass
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <p className="font-typewriter text-[11px] uppercase tracking-wider text-[#1c1b18]">
                Batch Spaces
              </p>
              <ul className="space-y-1.5">
                <li>
                  <Link href="/time-capsule" className="hover:text-[#a94432] transition-colors">
                    Time Capsule
                  </Link>
                </li>
                <li>
                  <Link href="/achievements" className="hover:text-[#a94432] transition-colors">
                    Achievements
                  </Link>
                </li>
                <li>
                  <Link href="/rewind" className="hover:text-[#a94432] transition-colors">
                    Four-Year Rewind
                  </Link>
                </li>
                <li>
                  <Link href="/contribute" className="hover:text-[#a94432] transition-colors">
                    Submit a Memory
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="text-sm space-y-2">
            <p className="font-typewriter text-[11px] uppercase tracking-wider text-[#1c1b18]">
              Archive Integrity
            </p>
            <p className="leading-relaxed text-xs sm:text-sm">
              Every photograph, story, audio clip, and achievement in this archive comes
              exclusively from verified student submissions reviewed by batch moderators. No
              fictional stories or synthetic media are published.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-4 text-xs font-typewriter">
              <Link href="/about" className="underline hover:text-[#b5412f]">
                About
              </Link>
              <Link href="/guidelines" className="underline hover:text-[#b5412f]">
                Guidelines
              </Link>
              <Link href="/privacy" className="underline hover:text-[#b5412f]">
                Privacy &amp; Takedown
              </Link>
              <Link href="/account" className="underline hover:text-[#b5412f]">
                My Account
              </Link>
              <Link href="/admin" className="underline hover:text-[#b5412f]">
                Moderation Desk
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#ddd3c0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#7b7466]">
          <p>Preserving the human side of engineering life at BIST Bhopal.</p>
          <p className="font-typewriter">Raisen Road • Kokta • Anand Nagar</p>
        </div>
      </div>
    </footer>
  );
}
