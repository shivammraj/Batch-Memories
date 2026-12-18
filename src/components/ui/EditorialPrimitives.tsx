import Link from "next/link";
import { AlertCircle, Upload, Camera } from "lucide-react";

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#ddd3c0]">
      <div className="max-w-2xl">
        <p className="font-typewriter text-xs uppercase tracking-[0.16em] text-[#a94432]">
          {eyebrow}
        </p>
        <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1c1b18] mt-1">
          {title}
        </h2>
        {description ? (
          <p className="text-sm sm:text-base text-[#5a554a] mt-2 leading-relaxed">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function EmptyArchiveNotice({
  title,
  message,
  ctaHref = "/contribute",
  ctaLabel = "Submit a real memory",
  category,
}: {
  title: string;
  message: string;
  ctaHref?: string;
  ctaLabel?: string;
  category?: string;
}) {
  const href = category ? `${ctaHref}?category=${encodeURIComponent(category)}` : ctaHref;

  return (
    <div className="scrapbook-card rounded-lg p-6 sm:p-8 text-center max-w-2xl mx-auto">
      <div className="w-11 h-11 rounded-full bg-[#f5e6e2] text-[#a94432] flex items-center justify-center mx-auto mb-3">
        <Camera className="w-5 h-5" />
      </div>
      <span className="archive-stamp text-[#b5412f] mb-3">
        Your Story Begins Here
      </span>
      <h3 className="font-editorial text-xl font-semibold text-[#1c1b18] mt-1">
        {title}
      </h3>
      <p className="text-sm text-[#5a554a] mt-2 leading-relaxed max-w-lg mx-auto">
        {message}
      </p>
      <div className="mt-5">
        <Link
          href={href}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#1c1b18] text-[#faf7f0] text-sm font-medium hover:bg-[#a94432] transition-colors"
        >
          <Upload className="w-4 h-4" />
          <span>{ctaLabel}</span>
        </Link>
      </div>
    </div>
  );
}

export function AssetPlaceholderFrame({
  label,
  assetPath,
  description,
  aspectClass = "aspect-[16/9]",
}: {
  label: string;
  assetPath: string;
  description: string;
  aspectClass?: string;
}) {
  return (
    <div
      className={`relative w-full ${aspectClass} rounded-md border border-dashed border-[#c5b79f] bg-[#ede6d6]/70 flex flex-col items-center justify-center p-6 text-center`}
    >
      <span className="archive-stamp text-[#a94432] mb-2">
        <AlertCircle className="w-3.5 h-3.5" />
        Asset Slot — Placeholder
      </span>
      <p className="font-editorial text-lg font-semibold text-[#1c1b18]">{label}</p>
      <p className="text-xs sm:text-sm text-[#5a554a] max-w-md mt-1.5 leading-relaxed">
        {description}
      </p>
      <code className="mt-3 px-2.5 py-1 rounded bg-[#faf7f0] border border-[#ddd3c0] font-typewriter text-[11px] text-[#1c1b18]">
        {assetPath}
      </code>
    </div>
  );
}
