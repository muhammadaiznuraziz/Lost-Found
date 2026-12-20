import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/** Tiruan struktur components/reports/report-card.tsx */
export function ReportCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full flex-col gap-4 rounded-[28px] border border-line bg-surface p-6 shadow-sm"
    >
      <div className="flex flex-col gap-2.5">
        {/* Judul 2 baris */}
        <div className="min-h-[3.5rem] space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>

        {/* Badge kategori & status */}
        <div className="flex items-center gap-1.5">
          <Skeleton className="h-5 w-16 shrink-0 rounded-full" />
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-5 w-14 shrink-0 rounded-full" />
        </div>

        {/* Metadata vertikal */}
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-24" />
        </div>
      </div>

      {/* Foto 4:3 */}
      <Skeleton className="mt-auto aspect-[4/3] w-full rounded-2xl" />
    </div>
  );
}

export function ReportCardSkeletonGrid({
  count = 8,
  className,
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
        className,
      )}
    >
      {Array.from({ length: count }).map((_, index) => (
        <ReportCardSkeleton key={index} />
      ))}
    </div>
  );
}
