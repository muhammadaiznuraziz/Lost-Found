import { FormPageSkeleton } from "@/components/skeletons/detail-page-skeleton";
import { SkeletonScreen } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <SkeletonScreen label="Memuat formulir…">
      <FormPageSkeleton fields={8} />
    </SkeletonScreen>
  );
}