import { DetailPageSkeleton } from "@/components/skeletons/detail-page-skeleton";
import { SkeletonScreen } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <SkeletonScreen label="Memuat detail…">
      <DetailPageSkeleton sidebarCards={2} />
    </SkeletonScreen>
  );
}