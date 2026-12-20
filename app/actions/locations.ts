"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { requireAdmin } from "@/lib/auth";
import { isLocationPinSchemaReady } from "@/lib/data/locations";
import { revalidateReferenceData } from "@/lib/revalidate";

const LIST_PATH = "/admin/lokasi";

function withMessage(path: string, key: "message" | "error", value: string) {
  return `${path}?${key}=${encodeURIComponent(value)}`;
}

function refreshLocationViews() {
  revalidatePath(LIST_PATH);
  revalidatePath("/admin");
  revalidatePath("/peta");
  revalidatePath("/cari");
  revalidatePath("/laporkan");
  revalidatePath("/laporkan/baru");
  revalidateReferenceData();
}

type ParsedNumber = { value: number | null } | null;

/** Baca angka opsional; `null` berarti input tidak valid. */
function parseOptionalNumber(
  raw: FormDataEntryValue | null,
  min: number,
  max: number,
): ParsedNumber {
  const text = String(raw ?? "").trim();
  if (!text) return { value: null };

  const value = Number(text.replace(",", "."));
  if (!Number.isFinite(value) || value < min || value > max) return null;

  return { value: Math.round(value * 100) / 100 };
}

interface LocationPayload {
  name: string;
  building: string | null;
  description: string | null;
  latitude: number | null;
  longitude: number | null;
  is_active: boolean;
  campus: number;
  pin_x: number | null;
  pin_y: number | null;
}

type ParseResult =
  | { ok: true; payload: LocationPayload }
  | { ok: false; error: string };

function parseLocationForm(formData: FormData): ParseResult {
  const name = String(formData.get("name") ?? "").trim();
  if (name.length < 3) return { ok: false, error: "Nama lokasi minimal 3 karakter." };
  if (name.length > 100) return { ok: false, error: "Nama lokasi maksimal 100 karakter." };

  const building = String(formData.get("building") ?? "").trim();
  if (building.length > 100) {
    return { ok: false, error: "Nama gedung maksimal 100 karakter." };
  }

  const description = String(formData.get("description") ?? "").trim();
  if (description.length > 500) {
    return { ok: false, error: "Deskripsi maksimal 500 karakter." };
  }

  const campus = Number(formData.get("campus") ?? 2);
  if (![1, 2, 3].includes(campus)) {
    return { ok: false, error: "Kampus tidak valid." };
  }

  const latitude = parseOptionalNumber(formData.get("latitude"), -90, 90);
  if (!latitude) {
    return { ok: false, error: "Latitude tidak valid (rentang -90 s/d 90)." };
  }

  const longitude = parseOptionalNumber(formData.get("longitude"), -180, 180);
  if (!longitude) {
    return { ok: false, error: "Longitude tidak valid (rentang -180 s/d 180)." };
  }

  const pinX = parseOptionalNumber(formData.get("pin_x"), 0, 1536);
  if (!pinX) {
    return { ok: false, error: "Koordinat pin X tidak valid." };
  }

  const pinY = parseOptionalNumber(formData.get("pin_y"), 0, 990);
  if (!pinY) {
    return { ok: false, error: "Koordinat pin Y tidak valid." };
  }

  if ((pinX.value === null) !== (pinY.value === null)) {
    return { ok: false, error: "Tandai pin pada denah atau kosongkan keduanya." };
  }

  const isActive = String(formData.get("is_active") ?? "true") !== "false";

  return {
    ok: true,
    payload: {
      name,
      building: building || null,
      description: description || null,
      latitude: latitude.value,
      longitude: longitude.value,
      is_active: isActive,
      campus,
      // Pin hanya berlaku pada denah Kampus 2 yang saat ini tersedia.
      pin_x: campus === 2 ? pinX.value : null,
      pin_y: campus === 2 ? pinY.value : null,
    },
  };
}

function mapWriteError(code: string | undefined, message: string) {
  if (code === "23505") return "Nama lokasi sudah dipakai. Gunakan nama lain.";
  if (code === "23503") {
    return "Lokasi masih dipakai laporan. Nonaktifkan lokasi ini sebagai gantinya.";
  }
  return message;
}

export async function createLocationAction(formData: FormData) {
  await requireAdmin();

  if (!isSupabaseConfigured) {
    redirect(withMessage(LIST_PATH, "error", "Supabase belum dikonfigurasi."));
  }

  if (!(await isLocationPinSchemaReady())) {
    redirect(
      withMessage(
        `${LIST_PATH}/baru`,
        "error",
        "Kolom pin belum ada di database. Jalankan migrasi 0015_campus_location_pins.sql terlebih dahulu.",
      ),
    );
  }

  const parsed = parseLocationForm(formData);
  if (!parsed.ok) {
    redirect(withMessage(`${LIST_PATH}/baru`, "error", parsed.error));
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("campus_locations")
    .insert(parsed.payload);

  if (error) {
    redirect(
      withMessage(
        `${LIST_PATH}/baru`,
        "error",
        mapWriteError(error.code, error.message),
      ),
    );
  }

  refreshLocationViews();
  redirect(withMessage(LIST_PATH, "message", "Lokasi baru berhasil ditambahkan."));
}

export async function updateLocationAction(formData: FormData) {
  await requireAdmin();

  const id = Number(formData.get("id"));
  const backTo = Number.isInteger(id) && id > 0 ? `${LIST_PATH}/${id}` : LIST_PATH;

  if (!Number.isInteger(id) || id <= 0) {
    redirect(withMessage(LIST_PATH, "error", "Lokasi tidak ditemukan."));
  }

  if (!isSupabaseConfigured) {
    redirect(withMessage(backTo, "error", "Supabase belum dikonfigurasi."));
  }

  if (!(await isLocationPinSchemaReady())) {
    redirect(
      withMessage(
        backTo,
        "error",
        "Kolom pin belum ada di database. Jalankan migrasi 0015_campus_location_pins.sql terlebih dahulu.",
      ),
    );
  }

  const parsed = parseLocationForm(formData);
  if (!parsed.ok) {
    redirect(withMessage(backTo, "error", parsed.error));
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("campus_locations")
    .update(parsed.payload)
    .eq("id", id);

  if (error) {
    redirect(withMessage(backTo, "error", mapWriteError(error.code, error.message)));
  }

  refreshLocationViews();
  redirect(withMessage(LIST_PATH, "message", "Lokasi berhasil diperbarui."));
}

export async function toggleLocationActiveAction(formData: FormData) {
  await requireAdmin();

  const id = Number(formData.get("id"));
  const nextActive = String(formData.get("next_active") ?? "") === "true";

  if (!Number.isInteger(id) || id <= 0) {
    redirect(withMessage(LIST_PATH, "error", "Lokasi tidak ditemukan."));
  }

  if (!isSupabaseConfigured) {
    redirect(withMessage(LIST_PATH, "error", "Supabase belum dikonfigurasi."));
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("campus_locations")
    .update({ is_active: nextActive })
    .eq("id", id);

  if (error) {
    redirect(withMessage(LIST_PATH, "error", error.message));
  }

  refreshLocationViews();
  redirect(
    withMessage(
      LIST_PATH,
      "message",
      nextActive ? "Lokasi diaktifkan kembali." : "Lokasi dinonaktifkan.",
    ),
  );
}

export async function deleteLocationAction(formData: FormData) {
  await requireAdmin();

  const id = Number(formData.get("id"));

  if (!Number.isInteger(id) || id <= 0) {
    redirect(withMessage(LIST_PATH, "error", "Lokasi tidak ditemukan."));
  }

  if (!isSupabaseConfigured) {
    redirect(withMessage(LIST_PATH, "error", "Supabase belum dikonfigurasi."));
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("campus_locations")
    .delete()
    .eq("id", id);

  if (error) {
    redirect(withMessage(LIST_PATH, "error", mapWriteError(error.code, error.message)));
  }

  refreshLocationViews();
  redirect(withMessage(LIST_PATH, "message", "Lokasi berhasil dihapus."));
}
