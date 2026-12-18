"use client";

import Link from "next/link";
import { AlertCircle, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="archival-grain min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="scrapbook-card rounded-lg p-8 max-w-md w-full text-center space-y-4">
        <div className="w-11 h-11 rounded-full bg-[#f5e6e2] text-[#a94432] flex items-center justify-center mx-auto">
          <AlertCircle className="w-5 h-5" />
        </div>
        <h1 className="font-editorial text-2xl font-semibold text-[#1c1b18]">
          Something went wrong while loading this page
        </h1>
        <p className="text-sm text-[#5a554a]">
          {error.message || "An unexpected archive error occurred."}
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#1c1b18] text-[#faf7f0] text-xs font-medium hover:bg-[#a94432]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Try Again</span>
          </button>
          <Link
            href="/"
            className="px-4 py-2 rounded-md border border-[#c5b79f] text-xs font-medium text-[#1c1b18]"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
