"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";

export function ErrorState({
  error,
  reset,
  title = "Terjadi kesalahan",
  description = "Halaman ini gagal dimuat. Coba muat ulang; jika masih gagal, kembali ke beranda.",
  homeHref = "/",
  homeLabel = "Kembali ke beranda",
}: {
  error: Error & { digest?: string };
  reset: () => void;
  title?: string;
  description?: string;
  homeHref?: string;
  homeLabel?: string;
}) {
  useEffect(() => {
    // Dicatat ke console agar terlihat di log server/Vercel.
    console.error(error);
  }, [error]);

  return (
    <div
      role="alert"
      className="mx-auto flex w-full max-w-lg flex-col items-center justify-center px-4 py-16 text-center"
    >
      <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-danger-soft text-danger">
        <AlertTriangle className="h-5 w-5" aria-hidden />
      </span>

      <h2 className="text-lg font-bold text-ink">{title}</h2>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted">
        {description}
      </p>

      {error.digest ? (
        <p className="mt-3 rounded-full bg-surface-2 px-3 py-1 text-xs text-muted">
          Kode kesalahan: {error.digest}
        </p>
      ) : null}

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <Button type="button" onClick={reset} size="sm">
          <RotateCcw className="h-4 w-4" aria-hidden />
          Coba lagi
        </Button>
        <Link href={homeHref} className={buttonVariants({ variant: "secondary", size: "sm" })}>
          {homeLabel}
        </Link>
      </div>
    </div>
  );
}
