import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/**
 * Panel daftar (header + baris berulang), meniru kartu daftar di
 * dasbor & panel admin.
 */
export function DataPanelSkeleton({
  rows = 5,
  className,
}: {
  rows?: number;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface shadow-[var(--shadow-card)]",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-32" />
          <Skeleton className="h-2.5 w-40" />
        </div>
        <Skeleton className="h-3 w-10" />
      </div>
      <ul className="divide-y divide-line">
        {Array.from({ length: rows }).map((_, index) => (
          <li
            key={index}
            className="flex items-center justify-between gap-3 px-5 py-4"
          >
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-3.5 w-1/2" />
              <Skeleton className="h-2.5 w-1/3" />
            </div>
            <Skeleton className="h-5 w-20 shrink-0 rounded-full" />
          </li>
        ))}
      </ul>
    </div>
  );
}
