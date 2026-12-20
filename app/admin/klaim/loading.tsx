import { ListPageSkeleton } from "@/components/skeletons/list-page-skeleton";
import { SkeletonScreen } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <SkeletonScreen label="Memuat daftar…">
      <ListPageSkeleton rows={6} showTabs showSearch />
    </SkeletonScreen>
  );
}