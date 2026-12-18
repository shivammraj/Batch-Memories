import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="archival-grain min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="scrapbook-card rounded-lg p-8 max-w-md w-full text-center space-y-4">
        <p className="font-typewriter text-xs uppercase tracking-widest text-[#a94432]">
          Archive Page Not Found
        </p>
        <h1 className="font-editorial text-3xl font-semibold text-[#1c1b18]">
          This page isn&rsquo;t in the batch notebook.
        </h1>
        <p className="text-sm text-[#5a554a]">
          Check the chapter or memory link, or return to the main archive.
        </p>
        <div className="pt-2 flex items-center justify-center gap-3">
          <Link
            href="/"
            className="px-4 py-2 rounded-md bg-[#1c1b18] text-[#faf7f0] text-xs font-medium hover:bg-[#a94432]"
          >
            Go Home
          </Link>
          <Link
            href="/memories"
            className="px-4 py-2 rounded-md border border-[#c5b79f] text-xs font-medium text-[#1c1b18]"
          >
            Browse Memories
          </Link>
        </div>
      </div>
    </div>
  );
}
