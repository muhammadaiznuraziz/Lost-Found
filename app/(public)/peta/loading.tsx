import { Skeleton } from "@/components/ui/skeleton";

export default function CampusMapLoading() {
  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 pb-6 sm:pb-10">
      <div className="space-y-2 pb-2">
        <Skeleton className="h-3 w-48" />
        <Skeleton className="h-8 w-64" />
      </div>

      <div className="overflow-hidden rounded-[24px] border border-line bg-surface shadow-md sm:rounded-[32px]">
        <div className="flex flex-col gap-2.5 border-b border-line p-3 sm:flex-row sm:items-center">
          <Skeleton className="h-8 w-32 rounded-full" />
          <Skeleton className="h-9 w-full rounded-full sm:ml-auto sm:w-64" />
        </div>
        <Skeleton className="aspect-[1536/990] w-full" />
        <div className="border-t border-line px-3.5 py-2.5">
          <Skeleton className="h-3 w-40" />
        </div>
      </div>

      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-3 w-24" />
        </div>
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-16 w-full rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
