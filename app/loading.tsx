import { Skeleton, SkeletonScreen } from "@/components/ui/skeleton";

export default function RootLoading() {
  return (
    <SkeletonScreen
      label="Memuat halaman…"
      className="mx-auto flex min-h-svh w-full max-w-3xl flex-col justify-center gap-4 px-4 py-10"
    >
      <Skeleton className="h-8 w-1/2" />
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="mt-4 h-44 w-full rounded-2xl" />
      <Skeleton className="h-44 w-full rounded-2xl" />
    </SkeletonScreen>
  );
}
