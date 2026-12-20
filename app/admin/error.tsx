"use client";

import { ErrorState } from "@/components/ui/error-state";

export default function AdminError({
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
      title="Panel admin gagal dimuat"
      description="Data admin tidak dapat diambil saat ini. Coba lagi sebentar lagi."
      homeHref="/admin"
      homeLabel="Muat ulang panel"
    />
  );
}
