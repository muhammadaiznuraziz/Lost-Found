import { DataPanelSkeleton } from "@/components/skeletons/data-panel-skeleton";
import { StatCardSkeletonGrid } from "@/components/skeletons/stat-card-skeleton";
import { Skeleton, SkeletonScreen } from "@/components/ui/skeleton";

export default function DashboardLoading() {
  return (
    <SkeletonScreen label="Memuat dasbor…" className="space-y-6">
      {/* Page header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="w-full max-w-md space-y-2">
          <Skeleton className="h-2.5 w-20" />
          <Skeleton className="h-7 w-56" />
          <Skeleton className="h-3 w-full" />
        </div>
        <Skeleton className="h-9 w-32 rounded-full" />
      </div>

      {/* Statistik */}
      <StatCardSkeletonGrid
        count={4}
        className="sm:grid-cols-2 xl:grid-cols-4"
      />

      {/* Panel laporan & notifikasi */}
      <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <DataPanelSkeleton rows={4} />
        <DataPanelSkeleton rows={4} />
      </div>

      {/* Aksi cepat */}
      <div className="grid gap-3 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton
            key={index}
            className="h-[76px] rounded-[var(--radius-card)]"
          />
        ))}
      </div>
    </SkeletonScreen>
  );
}
