"use client";

import Link from "next/link";
import { useState } from "react";
import {
  createLocationAction,
  updateLocationAction,
} from "@/app/actions/locations";
import {
  LocationPinPicker,
  type PinPoint,
} from "@/components/map/location-pin-picker";
import { Alert } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { CAMPUS_MAP_SOURCES } from "@/lib/constants";
import type { CampusLocation } from "@/types";

const CAMPUS_OPTIONS = [
  { value: 1, label: "Kampus 1 — Tuparev" },
  { value: 2, label: "Kampus 2 — Watubelah" },
  { value: 3, label: "Kampus 3 — Pengembangan" },
] as const;

export function LocationForm({
  mode,
  location,
  schemaReady,
}: {
  mode: "create" | "edit";
  location?: CampusLocation;
  schemaReady: boolean;
}) {
  const [campus, setCampus] = useState<number>(location?.campus ?? 2);
  const [pin, setPin] = useState<PinPoint | null>(
    location && location.pin_x != null && location.pin_y != null
      ? { x: Number(location.pin_x), y: Number(location.pin_y) }
      : null,
  );

  const action =
    mode === "create" ? createLocationAction : updateLocationAction;
  const mapSrc = CAMPUS_MAP_SOURCES[campus];

  return (
    <form action={action} className="space-y-5">
      {mode === "edit" && location ? (
        <input type="hidden" name="id" value={location.id} />
      ) : null}

      {!schemaReady ? (
        <Alert tone="warning" title="Migrasi database belum dijalankan">
          Jalankan{" "}
          <code className="font-mono">
            supabase/migrations/0015_campus_location_pins.sql
          </code>{" "}
          di Supabase SQL Editor (atau lewat <code>supabase db push</code>),
          lalu muat ulang halaman ini. Penyimpanan dinonaktifkan sampai kolom
          kampus dan pin tersedia.
        </Alert>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        {/* Detail lokasi */}
        <section className="space-y-4 rounded-[var(--radius-card)] border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5">
          <div>
            <h2 className="text-sm font-semibold text-ink">Detail lokasi</h2>
            <p className="mt-1 text-xs text-muted">
              Informasi ini dipakai di pilihan lokasi laporan dan daftar lokasi
              pada halaman peta.
            </p>
          </div>

          <Field label="Nama lokasi" htmlFor="name" required>
            <Input
              id="name"
              name="name"
              required
              minLength={3}
              maxLength={100}
              defaultValue={location?.name ?? ""}
              placeholder="Contoh: Perpustakaan Pusat"
            />
          </Field>

          <Field label="Gedung / area" htmlFor="building" hint="Opsional.">
            <Input
              id="building"
              name="building"
              maxLength={100}
              defaultValue={location?.building ?? ""}
              placeholder="Contoh: Gedung A"
            />
          </Field>

          <Field
            label="Deskripsi"
            htmlFor="description"
            hint="Petunjuk singkat letak atau fungsi lokasi."
          >
            <Textarea
              id="description"
              name="description"
              maxLength={500}
              defaultValue={location?.description ?? ""}
              placeholder="Contoh: Area baca, ruang diskusi, dan lobi perpustakaan."
            />
          </Field>

          <Field label="Kampus" htmlFor="campus" required>
            <Select
              id="campus"
              name="campus"
              value={campus}
              disabled={!schemaReady}
              onChange={(event) => {
                const next = Number(event.target.value);
                setCampus(next);
                if (!CAMPUS_MAP_SOURCES[next]) setPin(null);
              }}
            >
              {CAMPUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Latitude"
              htmlFor="latitude"
              hint="Opsional, untuk tautan peta."
            >
              <Input
                id="latitude"
                name="latitude"
                type="number"
                step="0.0000001"
                min={-90}
                max={90}
                defaultValue={location?.latitude ?? ""}
                placeholder="-6.7533"
              />
            </Field>
            <Field
              label="Longitude"
              htmlFor="longitude"
              hint="Opsional, untuk tautan peta."
            >
              <Input
                id="longitude"
                name="longitude"
                type="number"
                step="0.0000001"
                min={-180}
                max={180}
                defaultValue={location?.longitude ?? ""}
                placeholder="108.5135"
              />
            </Field>
          </div>

          <Field label="Status" htmlFor="is_active">
            <Select
              id="is_active"
              name="is_active"
              defaultValue={location ? String(location.is_active) : "true"}
            >
              <option value="true">Aktif — tampil di aplikasi</option>
              <option value="false">Nonaktif — disembunyikan</option>
            </Select>
          </Field>
        </section>

        {/* Pin pada denah */}
        <section className="space-y-4 rounded-[var(--radius-card)] border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5">
          <div>
            <h2 className="text-sm font-semibold text-ink">Pin pada denah</h2>
            <p className="mt-1 text-xs text-muted">
              Tentukan posisi lokasi di atas denah kampus agar muncul sebagai
              penanda di halaman peta publik.
            </p>
          </div>

          {mapSrc ? (
            <>
              <LocationPinPicker
                src={mapSrc}
                alt={`Denah Kampus ${campus}`}
                value={pin}
                onChange={setPin}
              />
              <input
                type="hidden"
                name="pin_x"
                value={pin ? String(pin.x) : ""}
              />
              <input
                type="hidden"
                name="pin_y"
                value={pin ? String(pin.y) : ""}
              />
            </>
          ) : (
            <div className="rounded-xl border border-dashed border-line bg-surface-2/50 p-6 text-center text-xs leading-relaxed text-muted">
              Denah Kampus {campus} belum tersedia. Pin hanya dapat dipasang
              pada denah Kampus 2; lokasi ini akan disimpan tanpa pin dan tetap
              muncul di daftar lokasi.
            </div>
          )}
        </section>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" disabled={!schemaReady}>
          {mode === "create" ? "Simpan lokasi" : "Simpan perubahan"}
        </Button>
        <Link
          href="/admin/lokasi"
          className={buttonVariants({ variant: "secondary" })}
        >
          Batal
        </Link>
      </div>
    </form>
  );
}
