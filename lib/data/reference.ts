import "server-only";

import { unstable_cache } from "next/cache";
import { cache } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createPublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { CampusLocation, Category } from "@/types";

/** Tag cache untuk seluruh data referensi (kategori & lokasi). */
export const REFERENCE_CACHE_TAG = "reference";

const REFERENCE_REVALIDATE = 60 * 60; // 1 jam — data master jarang berubah

/** Query mentah tanpa cache, bisa dipakai dengan klien apa pun. */
export async function fetchCategories(
  supabase: SupabaseClient,
): Promise<Category[]> {
  const { data } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("name");

  return (data as Category[] | null) ?? [];
}

/** Query mentah tanpa cache, bisa dipakai dengan klien apa pun. */
export async function fetchLocations(
  supabase: SupabaseClient,
): Promise<CampusLocation[]> {
  const { data } = await supabase
    .from("campus_locations")
    .select("*")
    .eq("is_active", true)
    .order("name");

  return (data as CampusLocation[] | null) ?? [];
}

/**
 * Kategori aktif. Di-cache lintas request (1 jam) dan di-dedupe per render
 * lewat React `cache`, jadi satu halaman tidak menembak Supabase berkali-kali.
 */
export const getCategories = cache(
  unstable_cache(
    async (): Promise<Category[]> => {
      if (!isSupabaseConfigured) return [];
      return fetchCategories(createPublicClient());
    },
    ["reference-categories"],
    { tags: [REFERENCE_CACHE_TAG], revalidate: REFERENCE_REVALIDATE },
  ),
);

/** Lokasi kampus aktif. Sama seperti `getCategories`: cache 1 jam. */
export const getLocations = cache(
  unstable_cache(
    async (): Promise<CampusLocation[]> => {
      if (!isSupabaseConfigured) return [];
      return fetchLocations(createPublicClient());
    },
    ["reference-locations-v2"],
    { tags: [REFERENCE_CACHE_TAG], revalidate: REFERENCE_REVALIDATE },
  ),
);

export function indexById<T extends { id: number }>(rows: T[]) {
  return new Map(rows.map((row) => [row.id, row]));
}
