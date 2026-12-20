import { Skeleton, SkeletonText } from "@/components/ui/skeleton";

/** Kerangka halaman detail (laporan, klaim, dsb). */
export function DetailPageSkeleton({ sidebarCards = 2 }: { sidebarCards?: number }) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="w-full max-w-md space-y-2">
          <Skeleton className="h-2.5 w-20" />
          <Skeleton className="h-7 w-56" />
          <Skeleton className="h-3 w-full" />
        </div>
        <Skeleton className="h-9 w-28 rounded-full" />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-[var(--radius-card)] border border-line bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6">
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-5 w-24 rounded-full" />
            <Skeleton className="h-5 w-28 rounded-full" />
          </div>
          <Skeleton className="mt-4 h-6 w-2/3" />
          <SkeletonText lines={4} className="mt-4" />
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-16 rounded-xl" />
            ))}
          </div>
        </div>

        <div className="space-y-5">
          {Array.from({ length: sidebarCards }).map((_, index) => (
            <div
              key={index}
              className="rounded-[var(--radius-card)] border border-line bg-surface p-5 shadow-[var(--shadow-card)]"
            >
              <Skeleton className="h-4 w-32" />
              <SkeletonText lines={3} className="mt-4" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Kerangka halaman form (profil, laporkan, klaim, edit). */
export function FormPageSkeleton({ fields = 6 }: { fields?: number }) {
  return (
    <div className="space-y-5">
      <div className="w-full max-w-md space-y-2">
        <Skeleton className="h-2.5 w-20" />
        <Skeleton className="h-7 w-52" />
        <Skeleton className="h-3 w-full" />
      </div>

      <div className="rounded-[var(--radius-card)] border border-line bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          {Array.from({ length: fields }).map((_, index) => (
            <div key={index} className="space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-11 w-full rounded-xl" />
            </div>
          ))}
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <Skeleton className="h-10 w-24 rounded-full" />
          <Skeleton className="h-11 w-36 rounded-full" />
        </div>
      </div>
    </div>
  );
}
