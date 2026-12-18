"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import {
  Menu,
  X,
  PlusCircle,
  Shield,
  Film,
  Compass,
  BookOpen,
  Archive,
  Mic,
  Hourglass,
  Award,
  GraduationCap,
  Users,
  UserCheck,
  Sparkles,
} from "lucide-react";
import { StudentBatchPass } from "@/types/domain";
import { cn } from "@/lib/utils";

const CORE_TABS = [
  { href: "/", label: "Enter", mobileLabel: "Enter", icon: Sparkles },
  {
    href: "/chapters",
    label: "Semester Journey",
    mobileLabel: "Journey",
    icon: BookOpen,
  },
  {
    href: "/campus",
    label: "Explore Campus",
    mobileLabel: "Campus",
    icon: Compass,
  },
  {
    href: "/memories",
    label: "Scrapbook",
    mobileLabel: "Scrapbook",
    icon: Archive,
  },
  {
    href: "/batchmates",
    label: "My Batch",
    mobileLabel: "Batch",
    icon: Users,
  },
];

const SECONDARY_LINKS = [
  { href: "/time-capsule", label: "Time Capsule", icon: Hourglass },
  { href: "/rewind", label: "Cinematic Rewind", icon: Film },
  { href: "/voices", label: "Batch Voices", icon: Mic },
  { href: "/seniors", label: "Seniors & Alumni", icon: GraduationCap },
  { href: "/achievements", label: "Milestones", icon: Award },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [batchPass, setBatchPass] = useState<StudentBatchPass | null>(null);
  const [adminRole, setAdminRole] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/batch-pass")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data?.batchPass) {
          setBatchPass(data.batchPass);
        }
      })
      .catch(() => {});

    fetch("/api/auth/session")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && (data?.role === "admin" || data?.role === "moderator")) {
          setAdminRole(data.role);
        } else if (active) {
          setAdminRole(null);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [pathname]);

  const isTabActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header className="sticky top-0 z-50 w-full bg-[#f3ebdd]/95 backdrop-blur-md border-b border-[#d9ceba]">
        {/* Subtle warm string-light hairline */}
        <div className="string-lights-bar" aria-hidden="true" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0 group rounded-md focus-visible:outline-2 focus-visible:outline-[#b5412f]"
          >
            <div className="w-9 h-9 rounded-sm bg-[#23201b] text-[#f6e3b4] flex items-center justify-center font-editorial italic text-lg border border-[#23201b] group-hover:bg-[#b5412f] group-hover:border-[#b5412f] transition-colors shadow-sm">
              B
            </div>
            <div className="leading-tight">
              <span className="block font-editorial font-semibold text-base tracking-tight text-[#23201b]">
                Batch Memories
              </span>
              <span className="block font-typewriter text-[10px] uppercase tracking-[0.14em] text-[#5c554a]">
                BIST Bhopal • Happily Ever After
              </span>
            </div>
          </Link>

          {/* Desktop 5-Tab Nav */}
          <nav
            className="hidden lg:flex items-center gap-1"
            aria-label="Main navigation"
          >
            {CORE_TABS.map((item) => {
              const Icon = item.icon;
              const active = isTabActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium tracking-wide transition-colors whitespace-nowrap",
                    active
                      ? "bg-[#23201b] text-[#faf6ee] shadow-sm"
                      : "text-[#5c554a] hover:text-[#23201b] hover:bg-[#e9dfcb]"
                  )}
                >
                  <Icon
                    className={cn(
                      "w-3.5 h-3.5",
                      active ? "text-[#f2d04b]" : "opacity-75"
                    )}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <Link
              href="/batchmates"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#c0b199] bg-[#fffdf8] text-xs font-medium text-[#23201b] hover:bg-[#e9dfcb] transition-colors"
              title="Set or update your Semester & Batch Pass"
            >
              <UserCheck className="w-3.5 h-3.5 text-[#b5412f]" />
              <span>
                {batchPass
                  ? `Sem ${batchPass.semesterNumber} • ${batchPass.batchLabel}`
                  : "Sem 3 • CSE 2025–2029"}
              </span>
            </Link>

            <Link
              href="/contribute"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#b5412f] text-[#faf6ee] text-xs font-medium hover:bg-[#963324] transition-colors shadow-sm"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Add Memory</span>
            </Link>

            {adminRole ? (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#b5412f]/40 bg-[#f5e6e2] text-xs font-medium text-[#b5412f]"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Admin</span>
              </Link>
            ) : null}
          </div>

          {/* Mobile triggers */}
          <div className="flex lg:hidden items-center gap-2">
            <Link
              href="/contribute"
              className="inline-flex items-center gap-1 px-3 py-2 min-h-[40px] rounded-md bg-[#b5412f] text-[#faf6ee] text-xs font-medium"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Add</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md border border-[#d9ceba] bg-[#fffdf8] text-[#23201b] hover:bg-[#e9dfcb]"
              aria-label={mobileOpen ? "Close more menu" : "Open more menu"}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Secondary Drawer */}
        {mobileOpen && (
          <nav
            aria-label="More pages"
            className="lg:hidden border-t border-[#d9ceba] bg-[#faf6ee] px-4 py-4 space-y-1.5 shadow-lg"
          >
            <p className="px-3 pb-1 font-typewriter text-[10px] uppercase tracking-wider text-[#766d60]">
              More Batch Spaces
            </p>
            {SECONDARY_LINKS.map((item) => {
              const Icon = item.icon;
              const active = isTabActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-2.5 px-3 py-2.5 min-h-[44px] rounded-md text-sm font-medium",
                    active
                      ? "bg-[#23201b] text-[#faf6ee]"
                      : "text-[#23201b] hover:bg-[#e9dfcb]"
                  )}
                >
                  <Icon className="w-4 h-4 opacity-75" />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            <div className="pt-3 mt-3 border-t border-[#d9ceba] flex flex-wrap gap-2">
              <Link
                href="/contribute"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center px-3 py-2.5 min-h-[44px] rounded-md bg-[#b5412f] text-[#faf6ee] text-sm font-medium"
              >
                Submit a Memory
              </Link>
              {adminRole ? (
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center px-3 py-2.5 min-h-[44px] rounded-md border border-[#b5412f]/40 bg-[#f5e6e2] text-[#b5412f] text-sm font-medium"
                >
                  Moderation Desk
                </Link>
              ) : null}
            </div>
          </nav>
        )}
      </header>

      {/* Thumb-friendly Mobile Bottom Navigation (5 Core Tabs) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-[#faf6ee]/95 backdrop-blur-md border-t border-[#d9ceba] shadow-[0_-4px_16px_rgba(35,32,27,0.08)]"
      >
        <div className="grid grid-cols-5 items-stretch">
          {CORE_TABS.map((item) => {
            const Icon = item.icon;
            const active = isTabActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 py-2 min-h-[54px] text-[11px] font-medium transition-colors",
                  active
                    ? "text-[#b5412f] bg-[#f3ebdd]/80"
                    : "text-[#5c554a] hover:text-[#23201b]"
                )}
              >
                <Icon
                  className={cn(
                    "w-4 h-4",
                    active ? "text-[#b5412f]" : "text-[#5c554a]"
                  )}
                />
                <span className="truncate max-w-full px-1">
                  {item.mobileLabel}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
