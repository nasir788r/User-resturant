export default function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#101b3b] shadow-sm animate-pulse">
      <div className="h-56 w-full bg-white/10 sm:h-60 lg:h-64" />
      <div className="space-y-3 p-5 sm:p-6">
        <div className="h-4 w-3/4 rounded bg-white/10" />
        <div className="h-3 w-full rounded bg-white/10" />
        <div className="h-3 w-2/3 rounded bg-white/10" />
        <div className="flex justify-between items-center mt-4">
          <div className="h-5 w-1/4 rounded bg-[#D8B969]/15" />
          <div className="h-9 w-24 rounded-full bg-[#D8B969]/20" />
        </div>
      </div>
    </div>
  );
}
