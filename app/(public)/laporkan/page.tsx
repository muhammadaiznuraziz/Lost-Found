import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  PackageCheck,
  PackageSearch,
  ShieldCheck,
  UserCheck,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Laporkan Barang | Platform Kampus",
  description:
    "Pilih jenis laporan: barang hilang atau barang temuan di lingkungan kampus.",
};

export default function ReportChoicePage() {
  return (
    <div className="page-shell mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:py-12">
      {/* Header Section */}
      <header className="text-center sm:text-left">
        <span className="inline-flex items-center rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-muted">
          Pusat Pelaporan Kampus
        </span>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink sm:text-3xl lg:text-4xl">
          Apa yang ingin kamu laporkan?
        </h1>
        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          Pilih kategori di bawah untuk memulai. Data kontak kamu akan
          dilindungi dan hanya digunakan untuk proses verifikasi.
        </p>
      </header>

      {/* Main Selection Cards */}
      <div className="mt-8 grid gap-5 md:grid-cols-2 md:gap-6">
        {/* Option 1: Barang Hilang */}
        <Link
          href="/laporkan/baru?type=LOST"
          className="group flex h-full flex-col justify-between rounded-2xl border border-line bg-surface p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-danger/60 hover:shadow-lg hover:shadow-danger/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger/40"
        >
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-danger/10 text-danger transition-colors duration-200 group-hover:bg-danger group-hover:text-white">
              <PackageSearch className="h-6 w-6" aria-hidden="true" />
            </div>

            <h2 className="mt-5 text-xl font-bold tracking-tight text-ink transition-colors group-hover:text-danger">
              Saya Kehilangan Barang
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Buat laporan agar sistem dan civitas kampus dapat membantu melacak
              barang kamu berdasarkan lokasi dan waktu kejadian.
            </p>

            <ul className="mt-6 space-y-3 border-t border-line/60 pt-5 text-sm text-ink-soft">
              <li className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-danger"
                  aria-hidden="true"
                />
                <span>Nama, kategori, waktu, dan lokasi terakhir</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-danger"
                  aria-hidden="true"
                />
                <span>Deskripsi umum & foto referensi barang</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-danger"
                  aria-hidden="true"
                />
                <span>Kontak disembunyikan dari publik</span>
              </li>
            </ul>
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-line/60 pt-4 text-sm font-semibold text-danger">
            <span>Buat Laporan Kehilangan</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </div>
        </Link>

        {/* Option 2: Barang Temuan */}
        <Link
          href="/laporkan/baru?type=FOUND"
          className="group flex h-full flex-col justify-between rounded-2xl border border-line bg-surface p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/60 hover:shadow-lg hover:shadow-brand/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
        >
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand/10 text-brand transition-colors duration-200 group-hover:bg-brand group-hover:text-white">
              <PackageCheck className="h-6 w-6" aria-hidden="true" />
            </div>

            <h2 className="mt-5 text-xl font-bold tracking-tight text-ink transition-colors group-hover:text-brand">
              Saya Menemukan Barang
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Daftarkan barang temuan kamu. Simpan ciri khusus secara privat
              untuk mencegah klaim palsu dari pihak yang tidak bertanggung
              jawab.
            </p>

            <ul className="mt-6 space-y-3 border-t border-line/60 pt-5 text-sm text-ink-soft">
              <li className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-brand"
                  aria-hidden="true"
                />
                <span>Nama, kategori, waktu, dan lokasi penemuan</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-brand"
                  aria-hidden="true"
                />
                <span>Foto umum & titik penyerahan barang</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-brand"
                  aria-hidden="true"
                />
                <span>Ciri rahasia hanya untuk verifikasi klaim</span>
              </li>
            </ul>
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-line/60 pt-4 text-sm font-semibold text-brand">
            <span>Buat Laporan Penemuan</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </div>
        </Link>
      </div>

      {/* Trust & Policy Strip (Lightweight, no clutter) */}
      <footer className="mt-10 grid gap-6 border-t border-line/70 pt-8 sm:grid-cols-2">
        <div className="flex items-start gap-3.5">
          <ShieldCheck
            className="mt-0.5 h-5 w-5 shrink-0 text-brand"
            aria-hidden="true"
          />
          <div>
            <h3 className="text-sm font-semibold text-ink">
              Privasi Data Terjamin
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Nomor kontak dan informasi sensitif tidak pernah ditampilkan ke
              publik. Komunikasi dimediasi dengan aman.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3.5">
          <UserCheck
            className="mt-0.5 h-5 w-5 shrink-0 text-info"
            aria-hidden="true"
          />
          <div>
            <h3 className="text-sm font-semibold text-ink">
              Moderasi & Verifikasi Admin
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Setiap laporan ditinjau sebelum tayang untuk mencegah spam,
              duplikasi, dan potensi penipuan.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
