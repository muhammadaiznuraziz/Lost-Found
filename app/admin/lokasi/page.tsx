import type { Metadata } from "next";
import Link from "next/link";
import { MapPinned, Pencil, Plus, Search, Trash2 } from "lucide-react";
import {
  deleteLocationAction,
  toggleLocationActiveAction,
} from "@/app/actions/locations";
import { ConfirmSubmitButton } from "@/components/admin/confirm-submit";
import { PageHeader } from "@/components/dashboard/page-header";
import { Pagination } from "@/components/reports/pagination";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Select } from "@/components/ui/field";
import { requireAdmin } from "@/lib/auth";
import {
  getAdminLocations,
  isLocationPinSchemaReady,
} from "@/lib/data/locations";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Lokasi & Pin",
};

const PAGE_SIZE = 20;

const actionButton =
  "inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-control)] border border-line-strong bg-surface px-2.5 text-xs font-medium transition-colors";
const secondaryAction = cn(actionButton, "text-ink-soft hover:bg-surface-2 hover:text-ink");
const dangerAction = cn(
  actionButton,
  "border-danger/30 text-danger hover:bg-danger-soft",
);

export default async function AdminLocationsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    campus?: string;
    status?: string;
    page?: string;
    message?: string;
    error?: string;
  }>;
}) {
  await requireAdmin();
  const query = await searchParams;

  const campus = ["1", "2", "3"].includes(query.campus ?? "")
    ? Number(query.campus)
    : undefined;
  const status =
    query.status === "active" || query.status === "inactive"
      ? query.status
      : undefined;
  const page = Math.max(1, Number.parseInt(query.page ?? "1", 10) || 1);

  const schemaReady = await isLocationPinSchemaReady();
  const { items: locations, totalPages } = await getAdminLocations({
    q: query.q,
    campus,
    status,
    page,
    pageSize: PAGE_SIZE,
  });

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Admin"
        title="Lokasi & pin kampus"
        description="Kelola lokasi/gedung kampus beserta titik pin pada denah. Lokasi aktif muncul di formulir laporan dan halaman peta."
        action={
          <Link
            href="/admin/lokasi/baru"
            className={buttonVariants({ size: "sm" })}
          >
            <Plus className="h-4 w-4" aria-hidden />
            Tambah lokasi
          </Link>
        }
      />

      {query.message ? <Alert tone="success">{query.message}</Alert> : null}
      {query.error ? <Alert tone="danger">{query.error}</Alert> : null}

      {!schemaReady ? (
        <Alert tone="warning" title="Migrasi database belum dijalankan">
          Jalankan{" "}
          <code className="font-mono">
            supabase/migrations/0015_campus_location_pins.sql
          </code>{" "}
          di Supabase SQL Editor (atau lewat <code>supabase db push</code>)
          agar kolom kampus dan pin tersedia. Daftar lokasi tetap dapat
          dilihat, tetapi penyimpanan dan filter kampus belum aktif.
        </Alert>
      ) : null}

      <form
        action="/admin/lokasi"
        className="flex flex-wrap items-end gap-2"
      >
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden
          />
          <Input
            name="q"
            defaultValue={query.q ?? ""}
            placeholder="Cari nama, gedung, deskripsi..."
            className="pl-9"
            aria-label="Cari lokasi"
          />
        </div>

        <Select
          name="campus"
          defaultValue={campus ? String(campus) : ""}
          className="w-auto min-w-36"
          aria-label="Filter kampus"
          disabled={!schemaReady}
        >
          <option value="">Semua kampus</option>
          <option value="1">Kampus 1</option>
          <option value="2">Kampus 2</option>
          <option value="3">Kampus 3</option>
        </Select>

        <Select
          name="status"
          defaultValue={status ?? ""}
          className="w-auto min-w-32"
          aria-label="Filter status"
        >
          <option value="">Semua status</option>
          <option value="active">Aktif</option>
          <option value="inactive">Nonaktif</option>
        </Select>

        <button
          type="submit"
          className="rounded-[var(--radius-control)] border border-line bg-surface px-3 py-2 text-sm font-semibold text-ink-soft hover:bg-surface-2"
        >
          Terapkan
        </button>
      </form>

      {locations.length > 0 ? (
        <div className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface shadow-[var(--shadow-card)]">
          <div className="hidden grid-cols-[1.6fr_0.6fr_0.7fr_0.7fr_1.5fr] gap-3 border-b border-line bg-surface-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-wide text-muted md:grid">
            <span>Lokasi</span>
            <span>Kampus</span>
            <span>Pin</span>
            <span>Status</span>
            <span className="text-right">Aksi</span>
          </div>
          <ul className="divide-y divide-line">
            {locations.map((location) => {
              const hasPin =
                location.pin_x != null && location.pin_y != null;

              return (
                <li
                  key={location.id}
                  className="grid gap-2.5 px-5 py-3.5 md:grid-cols-[1.6fr_0.6fr_0.7fr_0.7fr_1.5fr] md:items-center md:gap-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">
                      {location.name}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted">
                      {location.building ?? "Tanpa gedung"}
                      {hasPin
                        ? ` · pin (${Math.round(Number(location.pin_x))}, ${Math.round(Number(location.pin_y))})`
                        : ""}
                    </p>
                  </div>

                  <span className="text-xs text-ink-soft">
                    {location.campus ? `Kampus ${location.campus}` : "—"}
                  </span>

                  <span>
                    <Badge tone={hasPin ? "brand" : "neutral"}>
                      {hasPin ? "Terpasang" : "Belum"}
                    </Badge>
                  </span>

                  <span>
                    <Badge tone={location.is_active ? "brand" : "neutral"}>
                      {location.is_active ? "Aktif" : "Nonaktif"}
                    </Badge>
                  </span>

                  <div className="flex flex-wrap items-center gap-1.5 md:justify-end">
                    <Link
                      href={`/admin/lokasi/${location.id}`}
                      className={secondaryAction}
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden />
                      Edit
                    </Link>

                    <form action={toggleLocationActiveAction}>
                      <input type="hidden" name="id" value={location.id} />
                      <input
                        type="hidden"
                        name="next_active"
                        value={String(!location.is_active)}
                      />
                      <button type="submit" className={secondaryAction}>
                        {location.is_active ? "Nonaktifkan" : "Aktifkan"}
                      </button>
                    </form>

                    <form action={deleteLocationAction}>
                      <input type="hidden" name="id" value={location.id} />
                      <ConfirmSubmitButton
                        message={`Hapus lokasi "${location.name}"? Tindakan ini tidak dapat dibatalkan.`}
                        className={dangerAction}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden />
                        Hapus
                      </ConfirmSubmitButton>
                    </form>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        <EmptyState
          icon={MapPinned}
          title="Tidak ada lokasi"
          description={
            query.q || campus || status
              ? "Coba ubah kata kunci atau filter yang dipakai."
              : "Belum ada lokasi kampus yang terdaftar. Tambahkan lokasi pertama untuk mulai memasang pin."
          }
          action={
            <Link
              href="/admin/lokasi/baru"
              className={buttonVariants({ size: "sm" })}
            >
              <Plus className="h-4 w-4" aria-hidden />
              Tambah lokasi
            </Link>
          }
        />
      )}

      <Pagination
        page={page}
        totalPages={totalPages}
        basePath="/admin/lokasi"
        params={{
          q: query.q,
          campus: campus ? String(campus) : undefined,
          status,
        }}
      />
    </div>
  );
}
