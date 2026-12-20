import type { Metadata } from "next";
import Link from "next/link";
import {
  Search,
  PackageSearch,
  SearchX,
  Plus,
  SlidersHorizontal,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { RollingNumber } from "@/components/motion/rolling-number";
import { StaggerGroup, StaggerItem } from "@/components/motion/reveal";
import { Pagination } from "@/components/reports/pagination";
import { ReportCard } from "@/components/reports/report-card";
import { ReportFilters } from "@/components/reports/report-filters";
import { SearchChips, type SearchChip } from "@/components/reports/search-chips";
import { getPublicReports } from "@/lib/data/reports";
import { getCategories, getLocations } from "@/lib/data/reference";

export const metadata: Metadata = {
  title: "Cari Barang",
  description: "Telusuri laporan barang hilang dan temuan di kampus.",
};

type SearchParams = Record<string, string | string[] | undefined>;

function single(params: SearchParams, key: string) {
  const value = params[key];
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

type FilterValues = {
  q?: string;
  type?: string;
  category?: string;
  location?: string;
  from?: string;
  to?: string;
};

/**
 * Bangun URL /cari baru dengan mempertahankan filter yang sudah aktif.
 * Tanpa ini, mengklik satu chip akan menghapus filter lainnya.
 */
function buildHref(values: FilterValues, patch: FilterValues) {
  const merged: FilterValues = { ...values, ...patch };
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(merged)) {
    if (value) params.set(key, value);
  }

  const query = params.toString();
  return query ? `/cari?${query}` : "/cari";
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  const values = {
    q: single(params, "q"),
    type: single(params, "type"),
    category: single(params, "category"),
    location: single(params, "location"),
    from: single(params, "from"),
    to: single(params, "to"),
  };

  const pageParam = Number.parseInt(single(params, "page") ?? "1", 10);
  const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;

  const categoryId = Number.parseInt(values.category ?? "", 10);
  const locationId = Number.parseInt(values.location ?? "", 10);

  const [result, categories, locations] = await Promise.all([
    getPublicReports({
      q: values.q,
      type:
        values.type === "FOUND"
          ? "FOUND"
          : values.type === "LOST"
            ? "LOST"
            : undefined,
      categoryId: Number.isFinite(categoryId) ? categoryId : undefined,
      locationId: Number.isFinite(locationId) ? locationId : undefined,
      dateFrom: values.from,
      dateTo: values.to,
      page,
    }),
    getCategories(),
    getLocations(),
  ]);

  const filterChips: SearchChip[] = [
    {
      key: "all",
      label: "Semua",
      href: buildHref(values, { type: undefined, category: undefined }),
      active: !values.type && !values.category,
    },
    {
      key: "found",
      label: "Barang Temuan",
      href: buildHref(values, { type: "FOUND" }),
      active: values.type === "FOUND",
    },
    {
      key: "lost",
      label: "Barang Hilang",
      href: buildHref(values, { type: "LOST" }),
      active: values.type === "LOST",
    },
    ...categories.map((cat) => {
      const isSelected = values.category === String(cat.id);
      return {
        key: `category-${cat.id}`,
        label: cat.name,
        href: buildHref(values, {
          category: isSelected ? undefined : String(cat.id),
        }),
        active: isSelected,
      };
    }),
  ];

  return (
    <div className="min-h-svh bg-paper font-sans text-ink">
      <h1 className="sr-only">Cari barang hilang dan barang temuan kampus</h1>
      <div className="mx-auto w-full max-w-7xl px-4 pb-6 sm:px-6 md:pb-10 lg:px-8">
        {/* 2. FLOATING PILL SEARCH BAR (RESPONSIVE WIDTH) */}
        <form
          action="/cari"
          className="mt-6 flex w-full items-center rounded-full border border-line bg-surface px-4 py-3 shadow-sm transition-all focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20"
        >
          <Search className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
          <label htmlFor="q" className="sr-only">
            Kata kunci pencarian barang
          </label>
          <input
            id="q"
            type="text"
            name="q"
            defaultValue={values.q ?? ""}
            placeholder="Cari KTM, kunci motor, earphone, dompet..."
            className="ml-2.5 w-full bg-transparent text-sm text-ink placeholder:text-muted outline-none focus:outline-none"
          />
          {values.type && (
            <input type="hidden" name="type" value={values.type} />
          )}
          {values.category && (
            <input type="hidden" name="category" value={values.category} />
          )}
          {values.location && (
            <input type="hidden" name="location" value={values.location} />
          )}
          {values.from && (
            <input type="hidden" name="from" value={values.from} />
          )}
          {values.to && <input type="hidden" name="to" value={values.to} />}
          <button
            type="submit"
            className="ml-2 shrink-0 rounded-full bg-brand px-4 py-1.5 text-xs font-bold text-on-brand transition-colors hover:bg-brand-strong"
          >
            Cari
          </button>
        </form>

        {/* 3. FILTER CHIPS (SCROLL ON MOBILE, WRAP ON DESKTOP) */}
        <SearchChips chips={filterChips} />

        {/* ADVANCED FILTERS — lokasi & rentang tanggal (PRD 6.2) */}
        <details className="group mt-4">
          <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-xs font-bold text-ink-soft shadow-2xs transition-colors hover:bg-surface-2 hover:text-ink [&::-webkit-details-marker]:hidden">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Filter lanjutan
            {(values.location || values.from || values.to) && (
              <span className="rounded-full bg-brand px-1.5 py-0.5 text-[10px] font-bold text-on-brand">
                aktif
              </span>
            )}
          </summary>
          <div className="mt-3">
            <ReportFilters
              categories={categories}
              locations={locations}
              values={values}
            />
          </div>
        </details>

        {/* RESULT COUNTER */}
        <div className="mt-6 flex items-center justify-between px-1 text-xs font-semibold text-muted sm:text-sm">
          <span>
            <RollingNumber
              value={result.total}
              className="font-bold text-ink"
            />{" "}
            laporan ditemukan
          </span>
          {result.totalPages > 1 && (
            <span>
              Hal. {result.page} dari {result.totalPages}
            </span>
          )}
        </div>

        {/* 4. CARD GRID — konsisten dengan style ReportCard (gambar + Detail pill) */}
        {result.items.length > 0 ? (
          <StaggerGroup className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {result.items.map((report) => (
              <StaggerItem key={report.id} className="h-full">
                <ReportCard report={report} />
              </StaggerItem>
            ))}
          </StaggerGroup>
        ) : (
          <EmptyState
            className="mt-6 rounded-3xl border border-line bg-surface p-8 shadow-2xs"
            icon={result.total === 0 && values.q ? SearchX : PackageSearch}
            title={
              values.q
                ? "Belum ada laporan yang cocok"
                : "Belum ada laporan yang tayang"
            }
            description={
              values.q
                ? "Coba kata kunci lain atau buat laporan baru agar barangmu lebih mudah ditemukan."
                : "Laporan baru akan langsung tampil di sini setelah diverifikasi."
            }
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Link
                  href="/cari"
                  className={buttonVariants({
                    variant: "secondary",
                    size: "sm",
                  })}
                >
                  Reset
                </Link>
                <Link
                  href="/laporkan"
                  className={buttonVariants({ size: "sm" })}
                >
                  <Plus className="mr-1 h-4 w-4" />
                  Buat Laporan
                </Link>
              </div>
            }
          />
        )}

        {/* 5. PAGINATION */}
        <div className="mt-8">
          <Pagination
            page={result.page}
            totalPages={result.totalPages}
            basePath="/cari"
            params={{
              q: values.q,
              type: values.type,
              category: values.category,
              location: values.location,
              from: values.from,
              to: values.to,
            }}
          />
        </div>
      </div>
    </div>
  );
}
