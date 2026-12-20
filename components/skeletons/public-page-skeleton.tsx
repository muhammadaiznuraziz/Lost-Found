import { ReportCardSkeletonGrid } from "@/components/skeletons/report-card-skeleton";
import {
  Skeleton,
  SkeletonScreen,
  SkeletonText,
} from "@/components/ui/skeleton";

/**
 * Fallback skeleton halaman publik (hero, kategori, grid kartu laporan).
 *
 * Catatan: skeleton ini sengaja tidak dipasang sebagai `loading.tsx` di
 * level grup `(public)` maupun rute detail `laporan/[id]`, karena fallback
 * rute akan mengganti halaman lama sebelum foto tujuan sempat berpasangan
 * untuk animasi morph View Transition. Skeleton ini dipakai pada rute lain
 * yang tidak membutuhkan transisi tersebut.
 */
export function PublicPageSkeleton() {
  return (
    <SkeletonScreen
      label="Memuat halaman…"
      className="mx-auto w-full max-w-7xl px-4 pb-14 sm:px-6 lg:px-8"
    >
      {/* Hero */}
      <div className="rounded-[2.5rem] border border-line bg-surface p-6 shadow-sm sm:p-10">
        <div className="max-w-3xl space-y-4">
          <Skeleton className="h-9 w-2/3 max-w-md" />
          <Skeleton className="h-9 w-1/2 max-w-sm" />
          <SkeletonText lines={2} className="max-w-xl" />
          <Skeleton className="mt-6 h-14 w-full max-w-xl rounded-full" />
          <div className="flex flex-wrap gap-3 pt-2">
            <Skeleton className="h-12 w-40 rounded-full" />
            <Skeleton className="h-12 w-36 rounded-full" />
          </div>
        </div>
      </div>

      {/* Kategori */}
      <div className="mt-10 space-y-4">
        <Skeleton className="h-6 w-52" />
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 7 }).map((_, index) => (
            <Skeleton key={index} className="h-9 w-28 rounded-full" />
          ))}
        </div>
      </div>

      {/* Grid kartu laporan */}
      <div className="mt-10 space-y-4">
        <Skeleton className="h-6 w-56" />
        <ReportCardSkeletonGrid count={4} />
      </div>
    </SkeletonScreen>
  );
}
