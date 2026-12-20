import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  HandHeart,
  PackageSearch,
  Search,
  ShieldCheck,
  Waypoints,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  Reveal,
  StaggerGroup,
  StaggerItem,
} from "@/components/motion/reveal";
import { ReportCard } from "@/components/reports/report-card";
import { getPublicReports } from "@/lib/data/reports";

export default async function HomePage() {
  // Hapus getPublicStats & getCategories karena tidak dirender di UI
  const [found, lost] = await Promise.all([
    getPublicReports({ type: "FOUND", pageSize: 6 }),
    getPublicReports({ type: "LOST", pageSize: 6 }),
  ]);

  const recent = found.items;
  const recentLost = lost.items;

  const steps = [
    {
      icon: ClipboardCheck,
      title: "Laporkan",
      description:
        "Buat laporan barang hilang atau barang temuan lengkap dengan foto dan lokasi.",
      href: "/laporkan",
      cta: "Buat laporan",
    },
    {
      icon: PackageSearch,
      title: "Cari",
      description:
        "Telusuri laporan lewat kata kunci, kategori, dan lokasi kampus.",
      href: "/cari",
      cta: "Cari barang",
    },
    {
      icon: Waypoints,
      title: "Klaim",
      description:
        "Ajukan klaim beserta bukti kepemilikan. Admin memverifikasi sebelum penyerahan.",
      href: "/cara-kerja",
      cta: "Lihat detail",
    },
    {
      icon: HandHeart,
      title: "Kembali",
      description:
        "Barang diserahkan di titik layanan kampus dan proses ditutup dengan konfirmasi.",
      href: "/cara-kerja",
      cta: "Prosedur penyerahan",
    },
  ];

  const safetyNotes = [
    "Seluruh laporan diperiksa admin sebelum tampil publik.",
    "Kontak privat kamu hanya dapat dilihat oleh kamu dan admin.",
    "Sertakan cukup ciri umum di deskripsi; simpan ciri rahasia untuk bukti klaim.",
    "Bukti kepemilikan disimpan pada penyimpanan privat (non-publik).",
  ];

  const faqs = [
    {
      q: "Apakah menggunakan UMCheck berbayar?",
      a: "Gratis. Platform ini layanan internal kampus untuk membantu pencarian dan pengembalian barang.",
    },
    {
      q: "Laporan saya tampil di halaman publik?",
      a: "Tidak langsung. Laporan masuk status Menunggu Verifikasi dan tampil publik setelah admin menyetujuinya.",
    },
    {
      q: "Apakah kontak atau ciri rahasia barang tampil publik?",
      a: "Tidak. Kontak privat dan detail sensitif hanya dapat diakses oleh pemilik laporan dan admin.",
    },
    {
      q: "Bagaimana jika saya tidak yakin barang itu milik saya?",
      a: "Ajukan klaim dengan bukti kepemilikan. Admin akan memeriksa kecocokan bukti sebelum barang diserahkan.",
    },
    {
      q: "Di mana barang temuan harus diserahkan?",
      a: "Saat membuat laporan barang temuan, kamu memilih titik penyerahan. Administrator akan menyimpan barang tersebut sampai klaim sah disetujui.",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
      {/* 1. HERO */}
      <section className="relative overflow-hidden rounded-[2rem] border border-line bg-surface p-6 shadow-sm sm:rounded-[2.5rem] sm:p-10 lg:p-14">
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-12">
          <div className="max-w-2xl space-y-4">
            <h1 className="text-3xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-6xl">
              Hilang di kampus?
              <br />
              <span className="text-brand-strong">Cari di sini dulu.</span>
            </h1>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/laporkan"
                className={buttonVariants({
                  size: "lg",
                  className: "rounded-full font-semibold shadow-sm",
                })}
              >
                Laporkan barang
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link
                href="/cari"
                className={buttonVariants({
                  variant: "secondary",
                  size: "lg",
                  className: "rounded-full font-semibold",
                })}
              >
                <Search className="h-4 w-4" aria-hidden />
                Cari barang
              </Link>
            </div>
          </div>

          <div
            className="flex items-end justify-center gap-3 sm:gap-5 lg:justify-end"
            aria-hidden="true"
          >
            <Image
              src="/sketsa/kehilangan.svg"
              alt=""
              width={111}
              height={313}
              unoptimized
              className="h-38 w-auto sm:h-48 lg:h-[18rem]"
            />
            <Image
              src="/sketsa/menemukan.svg"
              alt=""
              width={124}
              height={258}
              unoptimized
              className="h-30 w-auto sm:h-50 lg:h-[18rem]"
            />
          </div>
        </div>
      </section>

      {/* 2. RECENT FOUND ITEMS (HORIZONTAL SCROLL) */}
      <StaggerGroup as="section" className="mt-10">
        <StaggerItem>
          <div className="flex items-center justify-between gap-3 sm:gap-4">
            <div className="min-w-0">
              <h2 className="text-base font-bold leading-snug tracking-tight text-ink sm:text-xl lg:text-2xl">
                Barang temuan terbaru
              </h2>
              <p className="mt-0.5 line-clamp-1 text-[11px] text-muted sm:text-xs lg:text-sm">
                Barang yang ditemukan dan siap diklaim pemiliknya.
              </p>
            </div>

            <Link
              href="/cari?type=FOUND"
              aria-label="Lihat semua barang temuan"
              className="group inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-brand-soft/70 px-3 text-xs font-semibold text-brand-strong transition-colors hover:bg-brand-soft sm:h-9 sm:gap-1.5 sm:px-3.5 sm:text-sm"
            >
              <span>Semua</span>
              <span className="hidden min-[380px]:inline">temuan</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 sm:h-4 sm:w-4"
                aria-hidden="true"
              />
            </Link>
          </div>
        </StaggerItem>

        {recent.length ? (
          <div className="-mx-4 mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {recent.map((report) => (
              <StaggerItem
                key={report.id}
                className="w-[270px] shrink-0 snap-start sm:w-[290px]"
              >
                <ReportCard report={report} />
              </StaggerItem>
            ))}
          </div>
        ) : (
          <p className="mt-4 rounded-[var(--radius-card)] border border-dashed border-line-strong bg-surface/60 px-6 py-10 text-center text-sm text-muted">
            Belum ada barang temuan yang tayang. Laporan baru akan tampil di
            sini setelah diverifikasi admin.
          </p>
        )}
      </StaggerGroup>

      {/* 3. RECENT LOST ITEMS (HORIZONTAL SCROLL) */}
      <StaggerGroup as="section" className="mt-10">
        <StaggerItem>
          <div className="flex items-center justify-between gap-3 sm:gap-4">
            <div className="min-w-0">
              <h2 className="text-base font-bold leading-snug tracking-tight text-ink sm:text-xl lg:text-2xl">
                Laporan kehilangan terbaru
              </h2>
            </div>

            <Link
              href="/cari?type=LOST"
              aria-label="Lihat semua laporan barang hilang"
              className="group inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-brand-soft/70 px-3 text-xs font-semibold text-brand-strong transition-colors hover:bg-brand-soft sm:h-9 sm:gap-1.5 sm:px-3.5 sm:text-sm"
            >
              <span className="min-[420px]:hidden">Semua hilang</span>
              <span className="hidden min-[420px]:inline">
                Semua laporan hilang
              </span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 sm:h-4 sm:w-4"
                aria-hidden="true"
              />
            </Link>
          </div>
        </StaggerItem>
        {recentLost.length ? (
          <div className="-mx-4 mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {recentLost.map((report) => (
              <StaggerItem
                key={report.id}
                className="w-[270px] shrink-0 snap-start sm:w-[290px]"
              >
                <ReportCard report={report} />
              </StaggerItem>
            ))}
          </div>
        ) : (
          <p className="mt-4 rounded-[var(--radius-card)] border border-dashed border-line-strong bg-surface/60 px-6 py-10 text-center text-sm text-muted">
            Belum ada laporan kehilangan yang tayang.
          </p>
        )}
      </StaggerGroup>

      {/* 4. HOW IT WORKS (HORIZONTAL SCROLL ON MOBILE/TABLET, 4-COL ON DESKTOP) */}
      <StaggerGroup as="section" className="mt-10">
        <StaggerItem>
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
                Cara kerjanya
              </h2>
              <p className="mt-1 text-sm text-muted">
                Empat langkah dari laporan sampai barang kembali.
              </p>
            </div>
            <Link
              href="/cara-kerja"
              className="shrink-0 text-sm font-semibold text-brand-strong hover:underline"
            >
              Panduan lengkap →
            </Link>
          </div>
        </StaggerItem>

        <div className="-mx-4 mt-4 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0 lg:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {steps.map((step, index) => (
            <StaggerItem
              key={step.title}
              className="w-[260px] shrink-0 snap-start sm:w-[280px] lg:w-auto"
            >
              <Link
                href={step.href}
                className="group flex h-full w-full flex-col rounded-[var(--radius-card)] border border-line bg-surface p-5 shadow-[var(--shadow-card)] transition-all hover:-translate-y-0.5 hover:border-brand/40"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft text-brand-strong">
                  <step.icon className="h-5 w-5" aria-hidden />
                </span>
                <p className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                  Langkah {index + 1}
                </p>
                <h3 className="mt-1 text-lg font-bold text-ink group-hover:text-brand-strong">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                  {step.description}
                </p>
                <span className="mt-4 text-sm font-semibold text-brand-strong">
                  {step.cta} →
                </span>
              </Link>
            </StaggerItem>
          ))}
        </div>
      </StaggerGroup>

      {/* 5. SAFETY & FAQ */}
      <StaggerGroup
        as="section"
        className="mt-7 grid gap-4 sm:mt-10 sm:gap-5 lg:grid-cols-12 lg:items-stretch"
      >
        {/* 1. TRUST ANCHOR: KEAMANAN & PRIVASI (5 kolom di desktop) */}
        <StaggerItem className="flex lg:col-span-5">
          <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl bg-[#0a53f8] p-5 text-white shadow-md sm:rounded-3xl sm:p-7 lg:p-8">
          {/* Decorative Ambient Light & Subtle Grid */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-white/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -left-12 h-40 w-40 rounded-full bg-black/15 blur-2xl"
          />

          <div className="relative">
            {/* Micro Pill Badge */}
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-white/95 backdrop-blur-sm sm:text-xs">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Perlindungan Data Kampus
            </span>

            <h2 className="mt-3 text-lg font-bold leading-snug tracking-tight text-white sm:mt-4 sm:text-xl lg:text-2xl">
              Keamanan & Privasi Terjaga
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-white/80 sm:text-sm">
              Setiap laporan dan bukti klaim diverifikasi berlapis untuk
              mencegah penyalahgunaan.
            </p>

            {/* List item dibungkus inner glass card halus agar lebih terstruktur */}
            <ul className="mt-4 space-y-2 sm:mt-6 sm:space-y-2.5">
              {safetyNotes.map((note) => (
                <li
                  key={note}
                  className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.07] p-2.5 text-xs leading-relaxed text-white/95 backdrop-blur-xs sm:rounded-2xl sm:p-3 sm:text-sm"
                >
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-white/20 text-white sm:h-5 sm:w-5">
                    <CheckCircle2
                      className="h-3 w-3 sm:h-3.5 sm:w-3.5"
                      aria-hidden="true"
                    />
                  </span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Footer note di dalam card agar tinggi seimbang dengan kolom FAQ */}
          <div className="relative mt-5 border-t border-white/15 pt-3.5 text-[11px] text-white/75 sm:mt-6 sm:pt-4 sm:text-xs">
            Dikelola resmi oleh administrator layanan UMCheck.
          </div>
          </div>
        </StaggerItem>

        {/* 2. INTERACTIVE FAQ CARD (7 kolom di desktop) */}
        <StaggerItem className="flex lg:col-span-7">
          <div className="flex h-full w-full flex-col justify-between rounded-2xl border border-line bg-surface p-5 shadow-sm sm:rounded-3xl sm:p-7 lg:p-8">
          <div>
            <div className="flex items-baseline justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-ink sm:text-xl lg:text-2xl">
                  Pertanyaan Umum
                </h2>
                <p className="mt-0.5 text-xs text-muted sm:text-sm">
                  Hal yang paling sering ditanyakan sebelum melapor atau
                  mengajukan klaim.
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-2 sm:mt-6 sm:space-y-2.5">
              {faqs.map((faq, idx) => (
                <details
                  key={faq.q}
                  open={idx === 0}
                  className="group rounded-xl border border-line/70 bg-surface-2/40 px-3.5 py-3 transition-all open:border-brand/30 open:bg-brand-soft/20 open:shadow-xs sm:rounded-2xl sm:px-5 sm:py-4"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-xs font-semibold leading-snug text-ink transition-colors group-hover:text-brand-strong sm:gap-4 sm:text-sm [&::-webkit-details-marker]:hidden">
                    <span className="flex items-start gap-2.5 sm:items-center sm:gap-3">
                      <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-surface text-[11px] font-bold text-muted shadow-2xs group-open:bg-[#0a53f8] group-open:text-white sm:mt-0 sm:h-6 sm:w-6 sm:rounded-lg sm:text-xs">
                        0{idx + 1}
                      </span>
                      <span>{faq.q}</span>
                    </span>

                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-muted transition-all duration-300 group-open:rotate-180 group-open:border-brand/30 group-open:bg-[#0a53f8] group-open:text-white sm:h-7 sm:w-7">
                      <ChevronDown
                        className="h-3.5 w-3.5 sm:h-4 sm:w-4"
                        aria-hidden="true"
                      />
                    </span>
                  </summary>

                  <p className="mt-2.5 pl-7 pr-2 text-xs leading-relaxed text-ink-soft sm:mt-3 sm:pl-9 sm:pr-4 sm:text-sm">
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>
          </div>

          {/* Jalur lanjut jika pertanyaan belum terjawab */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-line/70 pt-3.5 text-xs text-muted sm:mt-6 sm:pt-4 sm:text-sm">
            <span>Masih bingung soal alur verifikasi?</span>
            <Link
              href="/cara-kerja"
              className="inline-flex items-center gap-1 font-semibold text-brand-strong hover:underline"
            >
              Baca panduan lengkap
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          </div>
        </StaggerItem>
      </StaggerGroup>

      {/* 6. FINAL CTA */}
      <Reveal
        as="section"
        className="mt-10 overflow-hidden rounded-[var(--radius-card)] border border-line bg-gradient-to-r from-brand-soft/40 to-surface p-6 shadow-sm sm:p-10"
      >
        <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Setiap barang pantas pulang.
        </h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
          Punya barang hilang atau menemukan barang di kampus? Laporkan sekarang
          — admin kampus akan memverifikasi dan menghubungkan barangnya dengan
          pemiliknya.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/laporkan"
            className={buttonVariants({
              size: "lg",
              className: "rounded-full font-semibold",
            })}
          >
            Mulai laporan
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <Link
            href="/cara-kerja"
            className={buttonVariants({
              variant: "secondary",
              size: "lg",
              className: "rounded-full font-semibold",
            })}
          >
            Pahami prosesnya
          </Link>
        </div>
      </Reveal>
    </div>
  );
}
