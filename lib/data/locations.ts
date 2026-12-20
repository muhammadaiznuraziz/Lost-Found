import "server-only";

import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { CampusLocation } from "@/types";

export interface PaginatedLocations {
  items: CampusLocation[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;

function normalizePage(page?: number, pageSize?: number) {
  const safeSize = Math.min(
    Math.max(1, Math.floor(pageSize ?? DEFAULT_PAGE_SIZE)),
    MAX_PAGE_SIZE,
  );
  const safePage = Math.max(1, Math.floor(page ?? 1));
  return { page: safePage, pageSize: safeSize };
}

function paginate(
  items: CampusLocation[],
  total: number,
  page: number,
  pageSize: number,
): PaginatedLocations {
  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

function escapeSearchTerm(value: string) {
  return value.replace(/[%,()"'\\]/g, " ").replace(/\s+/g, " ").trim();
}

/**
 * Cek apakah kolom pin dari migrasi 0015 sudah ada. Hasilnya di-cache per
 * request agar halaman admin tidak menembak query cek berulang kali.
 */
export const isLocationPinSchemaReady = cache(async () => {
  if (!isSupabaseConfigured) return false;

  const supabase = await createClient();
  const { error } = await supabase
    .from("campus_locations")
    .select("campus, pin_x, pin_y, updated_at")
    .limit(1);

  return !error;
});

export interface AdminLocationFilters {
  q?: string;
  campus?: number;
  status?: "active" | "inactive";
  page?: number;
  pageSize?: number;
}

/** Daftar lokasi kampus untuk halaman admin (dengan filter & paginasi). */
export async function getAdminLocations(
  filters: AdminLocationFilters = {},
): Promise<PaginatedLocations> {
  const { page, pageSize } = normalizePage(filters.page, filters.pageSize);
  const empty = paginate([], 0, page, pageSize);
  if (!isSupabaseConfigured) return empty;

  const schemaReady = await isLocationPinSchemaReady();
  const supabase = await createClient();

  let request = supabase
    .from("campus_locations")
    .select("*", { count: "exact" });

  if (filters.campus && schemaReady) {
    request = request.eq("campus", filters.campus);
  }

  if (filters.status === "active") request = request.eq("is_active", true);
  if (filters.status === "inactive") request = request.eq("is_active", false);

  if (filters.q) {
    const term = escapeSearchTerm(filters.q);
    if (term) {
      request = request.or(
        `name.ilike.%${term}%,building.ilike.%${term}%,description.ilike.%${term}%`,
      );
    }
  }

  // Urutkan per kampus hanya bila kolomnya tersedia.
  request = schemaReady
    ? request.order("campus").order("name")
    : request.order("name");

  const from = (page - 1) * pageSize;
  const { data, count, error } = await request.range(from, from + pageSize - 1);

  if (error || !data) return empty;

  return paginate(
    (data as CampusLocation[] | null) ?? [],
    count ?? 0,
    page,
    pageSize,
  );
}

export const getLocationById = cache(
  async (id: number): Promise<CampusLocation | null> => {
    if (!isSupabaseConfigured) return null;

    const supabase = await createClient();
    const { data } = await supabase
      .from("campus_locations")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    return (data as CampusLocation | null) ?? null;
  },
);

export interface LocationUsage {
  asLocation: number;
  asDropoff: number;
}

/** Berapa banyak laporan yang memakai lokasi ini (mencegah hapus data aktif). */
export async function getLocationUsage(id: number): Promise<LocationUsage> {
  const empty = { asLocation: 0, asDropoff: 0 };
  if (!isSupabaseConfigured) return empty;

  const supabase = await createClient();
  const [asLocation, asDropoff] = await Promise.all([
    supabase
      .from("item_reports")
      .select("id", { count: "exact", head: true })
      .eq("location_id", id),
    supabase
      .from("item_reports")
      .select("id", { count: "exact", head: true })
      .eq("dropoff_location_id", id),
  ]);

  return {
    asLocation: asLocation.count ?? 0,
    asDropoff: asDropoff.count ?? 0,
  };
}
