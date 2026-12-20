import { ReportCardSkeletonGrid } from "@/components/skeletons/report-card-skeleton";
import { Skeleton, SkeletonScreen } from "@/components/ui/skeleton";

export default function SearchLoading() {
  return (
    <SkeletonScreen label="Memuat hasil pencarian…" className="min-h-svh bg-paper">
      <div className="mx-auto w-full max-w-7xl px-4 pb-6 sm:px-6 md:pb-10 lg:px-8">
        {/* Kolom pencarian */}
        <Skeleton className="mt-6 h-14 w-full rounded-full" />

        {/* Chip filter */}
        <div className="mt-4 flex gap-2 overflow-hidden pb-1.5">
          {Array.from({ length: 7 }).map((_, index) => (
            <Skeleton key={index} className="h-8 w-24 shrink-0 rounded-full" />
          ))}
        </div>

        {/* Jumlah hasil */}
        <div className="mt-6 flex items-center justify-between px-1">
          <Skeleton className="h-3.5 w-36" />
          <Skeleton className="h-3.5 w-20" />
        </div>

        {/* Hasil */}
        <ReportCardSkeletonGrid count={8} className="mt-4" />
      </div>
    </SkeletonScreen>
  );
}
