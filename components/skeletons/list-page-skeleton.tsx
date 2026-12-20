import { Skeleton } from "@/components/ui/skeleton";
import { DataPanelSkeleton } from "./data-panel-skeleton";

/**
 * Kerangka halaman daftar (dasbor & admin): judul, chip filter opsional,
 * kolom pencarian opsional, lalu panel daftar.
 */
export function ListPageSkeleton({
  rows = 6,
  showTabs = false,
  showSearch = false,
}: {
  rows?: number;
  showTabs?: boolean;
  showSearch?: boolean;
}) {
  return (
    <div className="space-y-5">
      {/* Page header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="w-full max-w-md space-y-2">
          <Skeleton className="h-2.5 w-20" />
          <Skeleton className="h-7 w-52" />
          <Skeleton className="h-3 w-full" />
        </div>
        <Skeleton className="h-9 w-32 rounded-full" />
      </div>

      {showTabs ? (
        <div className="flex gap-1 rounded-[var(--radius-control)] border border-line bg-surface p-1">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-8 flex-1 rounded-lg" />
          ))}
        </div>
      ) : null}

      {showSearch ? (
        <div className="flex flex-wrap items-center gap-2">
          <Skeleton className="h-10 w-full rounded-xl sm:max-w-sm" />
          <Skeleton className="h-10 w-20 rounded-[var(--radius-control)]" />
        </div>
      ) : null}

      <DataPanelSkeleton rows={rows} />
    </div>
  );
}
