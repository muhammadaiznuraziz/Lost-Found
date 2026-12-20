import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/** Tiruan struktur components/dashboard/stat-card.tsx */
export function StatCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="rounded-[var(--radius-card)] border border-line bg-surface p-4 shadow-[var(--shadow-card)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="w-full space-y-2">
          <Skeleton className="h-2.5 w-24" />
          <Skeleton className="h-7 w-12" />
        </div>
        <Skeleton className="h-9 w-9 shrink-0 rounded-lg" />
      </div>
      <Skeleton className="mt-3 h-2.5 w-32" />
    </div>
  );
}

export function StatCardSkeletonGrid({
  count = 4,
  className,
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div aria-hidden="true" className={cn("grid gap-3", className)}>
      {Array.from({ length: count }).map((_, index) => (
        <StatCardSkeleton key={index} />
      ))}
    </div>
  );
}
