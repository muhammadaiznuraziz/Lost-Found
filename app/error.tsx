"use client";

import { ErrorState } from "@/components/ui/error-state";

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-svh items-center justify-center bg-paper">
      <ErrorState
        error={error}
        reset={reset}
        title="Halaman gagal dimuat"
        description="Terjadi gangguan saat memuat halaman ini. Coba lagi, atau kembali ke beranda."
      />
    </div>
  );
}
