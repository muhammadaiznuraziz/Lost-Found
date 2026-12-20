"use client";

import { ErrorState } from "@/components/ui/error-state";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorState
      error={error}
      reset={reset}
      title="Dasbor gagal dimuat"
      description="Data dasbor tidak dapat diambil saat ini. Coba lagi sebentar lagi."
      homeHref="/dashboard"
      homeLabel="Muat ulang dasbor"
    />
  );
}
