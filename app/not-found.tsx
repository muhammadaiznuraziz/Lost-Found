import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Halaman tidak ditemukan",
};

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-paper px-6 py-16 text-center">
      <p className="text-sm font-semibold uppercase tracking-wider text-brand">
        404
      </p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
        Halaman tidak ditemukan
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
        Halaman yang kamu cari mungkin sudah dipindahkan, dihapus, atau
        tautannya tidak valid.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <Link href="/" className={buttonVariants({ size: "sm" })}>
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Kembali ke beranda
        </Link>
        <Link
          href="/cari"
          className={buttonVariants({ variant: "secondary", size: "sm" })}
        >
          <Search className="h-4 w-4" aria-hidden />
          Cari barang
        </Link>
      </div>
    </main>
  );
}
