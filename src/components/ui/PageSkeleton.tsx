export function PageSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6 animate-pulse">
      <div className="h-8 w-56 bg-[#ede6d6] rounded" />
      <div className="h-4 w-96 max-w-full bg-[#ede6d6] rounded" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="h-48 rounded-lg bg-[#ede6d6]/80 border border-[#ddd3c0]"
          />
        ))}
      </div>
    </div>
  );
}
