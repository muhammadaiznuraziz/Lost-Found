import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { LocationForm } from "../location-form";
import { requireAdmin } from "@/lib/auth";
import { isLocationPinSchemaReady } from "@/lib/data/locations";

export const metadata: Metadata = {
  title: "Tambah Lokasi",
};

export default async function AdminCreateLocationPage() {
  await requireAdmin();
  const schemaReady = await isLocationPinSchemaReady();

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
        title="Tambah lokasi"
        description="Isi detail lokasi, pilih kampus, lalu tandai posisinya di atas denah."
      />

      <LocationForm mode="create" schemaReady={schemaReady} />
    </div>
  );
}
