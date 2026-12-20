import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Trash2 } from "lucide-react";
import { deleteLocationAction } from "@/app/actions/locations";
import { ConfirmSubmitButton } from "@/components/admin/confirm-submit";
import { PageHeader } from "@/components/dashboard/page-header";
import { Alert } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { LocationForm } from "../location-form";
import { requireAdmin } from "@/lib/auth";
import {
  getLocationById,
  getLocationUsage,
  isLocationPinSchemaReady,
} from "@/lib/data/locations";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Edit Lokasi",
};

export default async function AdminEditLocationPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ message?: string; error?: string }>;
}) {
  await requireAdmin();

  const { id } = await params;
  const query = await searchParams;
  const locationId = Number(id);

  if (!Number.isInteger(locationId) || locationId <= 0) notFound();

  const location = await getLocationById(locationId);
  if (!location) notFound();

  const [schemaReady, usage] = await Promise.all([
    isLocationPinSchemaReady(),
    getLocationUsage(locationId),
  ]);

  const totalUsage = usage.asLocation + usage.asDropoff;

  return (
    <div className="space-y-5">
      <Link
        href="/admin/lokasi"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Kembali ke daftar lokasi
      </Link>

      <PageHeader
        eyebrow="Admin · Lokasi"
        title={location.name}
        description={
          location.updated_at
            ? `Terakhir diperbarui ${formatDateTime(location.updated_at)}.`
            : "Perbarui detail lokasi dan posisi pin pada denah kampus."
        }
        action={
          <Link
            href="/peta"
            className={buttonVariants({ variant: "secondary", size: "sm" })}
          >
            Lihat di peta
          </Link>
        }
      />

      {query.message ? <Alert tone="success">{query.message}</Alert> : null}
      {query.error ? <Alert tone="danger">{query.error}</Alert> : null}

      <LocationForm mode="edit" location={location} schemaReady={schemaReady} />

      {/* Zona berbahaya: hapus lokasi */}
      <section className="space-y-3 rounded-[var(--radius-card)] border border-danger/25 bg-danger-soft/30 p-4 sm:p-5">
        <div>
          <h2 className="text-sm font-semibold text-ink">Hapus lokasi</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            {totalUsage > 0
              ? `Lokasi ini sudah dipakai di ${usage.asLocation} laporan sebagai lokasi kejadian dan ${usage.asDropoff} laporan sebagai titik serah terima. Lokasi yang sudah dipakai tidak dapat dihapus — nonaktifkan saja agar tidak muncul di pilihan baru.`
              : "Lokasi belum dipakai laporan mana pun. Menghapus lokasi bersifat permanen."}
          </p>
        </div>

        <form action={deleteLocationAction}>
          <input type="hidden" name="id" value={location.id} />
          <ConfirmSubmitButton
            message={`Hapus lokasi "${location.name}"? Tindakan ini tidak dapat dibatalkan.`}
            className={buttonVariants({
              variant: "danger",
              size: "sm",
              className: "gap-1.5",
            })}
          >
            <Trash2 className="h-4 w-4" aria-hidden />
            Hapus lokasi
          </ConfirmSubmitButton>
        </form>
      </section>
    </div>
  );
}
