import { DataPanelSkeleton } from "@/components/skeletons/data-panel-skeleton";
import { StatCardSkeletonGrid } from "@/components/skeletons/stat-card-skeleton";
import { Skeleton, SkeletonScreen } from "@/components/ui/skeleton";

export default function AdminLoading() {
  return (
    <SkeletonScreen label="Memuat panel admin…" className="space-y-6">
      {/* Page header */}
      <div className="w-full max-w-md space-y-2">
        <Skeleton className="h-2.5 w-16" />
        <Skeleton className="h-7 w-64" />
        <Skeleton className="h-3 w-full" />
      </div>

      {/* Statistik */}
      <StatCardSkeletonGrid
        count={6}
        className="sm:grid-cols-2 xl:grid-cols-3"
      />

      {/* Antrian verifikasi & klaim */}
      <div className="grid gap-5 lg:grid-cols-2">
        <DataPanelSkeleton rows={5} />
        <DataPanelSkeleton rows={5} />
      </div>
    </SkeletonScreen>
  );
}
