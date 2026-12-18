"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn, UserPlus, LogOut, Shield, Mail, AlertCircle } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { BIST_INSTITUTION } from "@/lib/bist-defaults";
import { Profile, UserRole } from "@/types/domain";
import { cn } from "@/lib/utils";

export function LoginClient({
  supabaseConfigured,
  initialUser,
  nextPath,
}: {
  supabaseConfigured: boolean;
  initialUser: {
    email: string;
    role: UserRole;
    profile: Profile | null;
  } | null;
  nextPath: string;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup" | "magic">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [branch, setBranch] = useState("Computer Science & Engineering");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const { error: authErr } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authErr) {
        setError(authErr.message);
        return;
      }
      router.push(nextPath || "/");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const { data, error: signUpErr } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath || "/")}`,
          data: {
            full_name: fullName.trim(),
            roll_number: rollNumber.trim(),
            branch: branch.trim(),
          },
        },
      });
      if (signUpErr) {
        setError(signUpErr.message);
        return;
      }
      if (data.session) {
        router.push(nextPath || "/");
        router.refresh();
      } else {
        setMessage(
          "Registration created. Check your inbox to confirm your email address, then sign in."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleMagicLink(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const { error: otpErr } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath || "/")}`,
        },
      });
      if (otpErr) {
        setError(otpErr.message);
        return;
      }
      setMessage("One-time sign-in link sent. Check your email inbox.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSignOut() {
    setLoading(true);
    await fetch("/api/auth/logout", { method: "POST" });
    const supabase = createBrowserSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.refresh();
    setLoading(false);
  }

  if (!supabaseConfigured) {
    return (
      <div className="scrapbook-card rounded-lg p-6 sm:p-8 max-w-xl mx-auto space-y-4">
        <div className="flex items-center gap-2 text-[#b57c2e] font-typewriter text-xs uppercase tracking-wider">
          <AlertCircle className="w-4 h-4" />
          <span>Supabase Configuration Required</span>
        </div>
        <h1 className="font-editorial text-2xl font-semibold text-[#1c1b18]">
          Connect Your Supabase Project to Enable Student Login
        </h1>
        <p className="text-sm text-[#5a554a] leading-relaxed">
          Authentication, private pending uploads, moderation, anonymous polls,
          and the Time Capsule require Supabase environment variables in{" "}
          <code>.env.local</code>:
        </p>
        <pre className="p-4 rounded bg-[#151412] text-[#f3ede2] font-typewriter text-xs overflow-x-auto">
{`NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key`}
        </pre>
        <p className="text-xs text-[#7b7466]">
          Apply migrations in <code>supabase/migrations/0001_initial_schema.sql</code>{" "}
          and <code>0002_rls_and_storage.sql</code>, then run <code>supabase/seed.sql</code>.
        </p>
      </div>
    );
  }

  if (initialUser) {
    return (
      <div className="scrapbook-card rounded-lg p-6 sm:p-8 max-w-xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4 border-b border-[#ede6d6] pb-4">
          <div>
            <p className="font-typewriter text-xs uppercase tracking-wider text-[#2f4f3e]">
              Signed In • {BIST_INSTITUTION.shortName}
            </p>
            <h1 className="font-editorial text-2xl font-semibold text-[#1c1b18] mt-1">
              {initialUser.profile?.full_name || initialUser.email}
            </h1>
          </div>
          <span className="font-typewriter text-xs uppercase px-2.5 py-1 rounded bg-[#ede6d6] text-[#1c1b18]">
            Role: {initialUser.role}
          </span>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="font-typewriter text-[11px] uppercase text-[#7b7466]">Email</dt>
            <dd className="text-[#1c1b18] mt-0.5">{initialUser.email}</dd>
          </div>
          <div>
            <dt className="font-typewriter text-[11px] uppercase text-[#7b7466]">Roll Number</dt>
            <dd className="text-[#1c1b18] mt-0.5">
              {initialUser.profile?.roll_number || "Not added"}
            </dd>
          </div>
          <div>
            <dt className="font-typewriter text-[11px] uppercase text-[#7b7466]">Branch</dt>
            <dd className="text-[#1c1b18] mt-0.5">
              {initialUser.profile?.branch || "Engineering"}
            </dd>
          </div>
        </dl>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/contribute"
            className="px-4 py-2 rounded-md bg-[#a94432] text-[#faf7f0] text-xs font-medium hover:bg-[#8e3627]"
          >
            Submit a Memory
          </Link>
          <Link
            href="/time-capsule"
            className="px-4 py-2 rounded-md border border-[#c5b79f] bg-[#faf7f0] text-[#1c1b18] text-xs font-medium hover:bg-[#ede6d6]"
          >
            Time Capsule
          </Link>
          {(initialUser.role === "admin" || initialUser.role === "moderator") && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#1c1b18] text-[#faf7f0] text-xs font-medium"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Admin Dashboard</span>
            </Link>
          )}
          <button
            type="button"
            disabled={loading}
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-[#ddd3c0] text-xs font-medium text-[#5a554a] hover:text-[#1c1b18] ml-auto"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="scrapbook-card rounded-lg p-6 sm:p-8 max-w-lg mx-auto space-y-6">
      <div>
        <p className="font-typewriter text-xs uppercase tracking-[0.15em] text-[#b5412f]">
          {BIST_INSTITUTION.shortName} • Moderators &amp; Admins Only
        </p>
        <h1 className="font-editorial text-3xl font-semibold text-[#23201b] mt-1">
          Moderation Desk Sign In
        </h1>
        <p className="text-sm text-[#5c554a] mt-1">
          Regular students do <strong>not</strong> need to sign in — use{" "}
          <Link href="/batchmates" className="underline text-[#b5412f] font-medium">
            My Batch Pass
          </Link>{" "}
          or{" "}
          <Link href="/contribute" className="underline text-[#b5412f] font-medium">
            Contribute
          </Link>{" "}
          directly. Sign in here only if you manage moderation on{" "}
          <code>/admin</code>.
        </p>
      </div>

      {/* Mode tabs */}
      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-md bg-[#ede6d6]">
        {(
          [
            { id: "signin", label: "Sign In" },
            { id: "signup", label: "Register" },
            { id: "magic", label: "Email Link" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setMode(tab.id);
              setError(null);
              setMessage(null);
            }}
            className={cn(
              "py-2 rounded text-xs font-medium transition-colors",
              mode === tab.id
                ? "bg-[#fffdf8] text-[#1c1b18] shadow-sm"
                : "text-[#5a554a] hover:text-[#1c1b18]"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {mode === "signin" && (
        <form onSubmit={handleSignIn} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-medium text-[#1c1b18] mb-1">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@bistbhopal.ac.in"
              className="w-full px-3.5 py-2.5 rounded-md border border-[#c5b79f] bg-[#fffdf8] text-sm"
            />
          </div>
          <div>
            <label htmlFor="login-password" className="block text-xs font-medium text-[#1c1b18] mb-1">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-md border border-[#c5b79f] bg-[#fffdf8] text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-md bg-[#1c1b18] text-[#faf7f0] text-sm font-medium hover:bg-[#a94432] disabled:opacity-50 transition-colors"
          >
            <LogIn className="w-4 h-4" />
            <span>{loading ? "Signing in..." : "Sign In"}</span>
          </button>
        </form>
      )}

      {mode === "signup" && (
        <form onSubmit={handleSignUp} className="space-y-4">
          <div>
            <label htmlFor="signup-name" className="block text-xs font-medium text-[#1c1b18] mb-1">
              Full Name
            </label>
            <input
              id="signup-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your name as known in the batch"
              className="w-full px-3.5 py-2.5 rounded-md border border-[#c5b79f] bg-[#fffdf8] text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="signup-roll" className="block text-xs font-medium text-[#1c1b18] mb-1">
                Enrollment / Roll No.
              </label>
              <input
                id="signup-roll"
                type="text"
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value)}
                placeholder="Optional"
                className="w-full px-3.5 py-2.5 rounded-md border border-[#c5b79f] bg-[#fffdf8] text-sm"
              />
            </div>
            <div>
              <label htmlFor="signup-branch" className="block text-xs font-medium text-[#1c1b18] mb-1">
                Branch
              </label>
              <input
                id="signup-branch"
                type="text"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-md border border-[#c5b79f] bg-[#fffdf8] text-sm"
              />
            </div>
          </div>
          <div>
            <label htmlFor="signup-email" className="block text-xs font-medium text-[#1c1b18] mb-1">
              Email Address
            </label>
            <input
              id="signup-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-md border border-[#c5b79f] bg-[#fffdf8] text-sm"
            />
          </div>
          <div>
            <label htmlFor="signup-password" className="block text-xs font-medium text-[#1c1b18] mb-1">
              Password (min 8 chars)
            </label>
            <input
              id="signup-password"
              type="password"
              minLength={8}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-md border border-[#c5b79f] bg-[#fffdf8] text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-md bg-[#a94432] text-[#faf7f0] text-sm font-medium hover:bg-[#8e3627] disabled:opacity-50 transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            <span>{loading ? "Creating account..." : "Create Batch Account"}</span>
          </button>
        </form>
      )}

      {mode === "magic" && (
        <form onSubmit={handleMagicLink} className="space-y-4">
          <div>
            <label htmlFor="magic-email" className="block text-xs font-medium text-[#1c1b18] mb-1">
              Email Address
            </label>
            <input
              id="magic-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-md border border-[#c5b79f] bg-[#fffdf8] text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-md bg-[#1c1b18] text-[#faf7f0] text-sm font-medium hover:bg-[#a94432] disabled:opacity-50 transition-colors"
          >
            <Mail className="w-4 h-4" />
            <span>{loading ? "Sending link..." : "Send Sign-In Link"}</span>
          </button>
        </form>
      )}

      {message && (
        <p className="text-xs text-[#2f4f3e] bg-[#e6eee9] px-3.5 py-2.5 rounded">
          {message}
        </p>
      )}
      {error && (
        <p className="text-xs text-[#a94432] bg-[#f5e6e2] px-3.5 py-2.5 rounded">
          {error}
        </p>
      )}
    </div>
  );
}
