import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Blok dasar skeleton. Pakai `className` untuk mengatur ukuran/bentuk.
 * `animate-pulse` otomatis berhenti saat pengguna memilih
 * prefers-reduced-motion (lihat app/globals.css).
 */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-lg bg-line/70", className)}
    />
  );
}

/** Beberapa baris teks palsu dengan baris terakhir lebih pendek. */
export function SkeletonText({
  lines = 3,
  className,
  lineClassName,
}: {
  lines?: number;
  className?: string;
  lineClassName?: string;
}) {
  return (
    <div className={cn("space-y-2", className)} aria-hidden="true">
      {Array.from({ length: lines }).map((_, index) => (
        <div
          key={index}
          className={cn(
            "h-3 animate-pulse rounded-full bg-line/70",
            index === lines - 1 ? "w-2/3" : "w-full",
            lineClassName,
          )}
        />
      ))}
    </div>
  );
}

/**
 * Pembungkus skeleton untuk pembaca layar: menampilkan status "sedang memuat"
 * tanpa membacakan semua blok dekoratif di dalamnya.
 */
export function SkeletonScreen({
  children,
  label = "Memuat konten…",
  className,
}: {
  children: ReactNode;
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-live="polite"
      className={cn(className)}
    >
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}
