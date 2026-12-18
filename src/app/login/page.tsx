import { Suspense } from "react";
import type { Metadata } from "next";
import { getAuthenticatedContext } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { LoginClient } from "@/components/auth/LoginClient";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

export const metadata: Metadata = {
  title: "Student Login",
  description: "Authenticate as a BIST Bhopal batch member.",
};

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const [{ next }, authCtx] = await Promise.all([
    searchParams,
    getAuthenticatedContext(),
  ]);

  const safeNext = next && next.startsWith("/") ? next : "/";

  return (
    <div className="archival-grain min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <LoginClient
        supabaseConfigured={isSupabaseConfigured()}
        initialUser={
          authCtx
            ? {
                email: authCtx.email,
                role: authCtx.role,
                profile: authCtx.profile,
              }
            : null
        }
        nextPath={safeNext}
      />
    </div>
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton rows={1} />}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}
