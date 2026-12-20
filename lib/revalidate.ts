import "server-only";

import { revalidateTag } from "next/cache";
import { PUBLIC_REPORTS_TAG, PUBLIC_STATS_TAG } from "@/lib/data/reports";
import { REFERENCE_CACHE_TAG } from "@/lib/data/reference";

/**
 * Invalidasi cache data publik (`unstable_cache`) yang dipakai halaman depan,
 * pencarian, dan detail laporan. `revalidatePath` saja tidak cukup untuk
 * membersihkan entri `unstable_cache` yang bertag.
 */
export function revalidatePublicData() {
  revalidateTag(PUBLIC_REPORTS_TAG, { expire: 0 });
  revalidateTag(PUBLIC_STATS_TAG, { expire: 0 });
}

/**
 * Invalidasi cache data referensi (kategori & lokasi kampus) yang dipakai
 * halaman publik seperti /peta, /cari, dan formulir laporan.
 */
export function revalidateReferenceData() {
  revalidateTag(REFERENCE_CACHE_TAG, { expire: 0 });
}
