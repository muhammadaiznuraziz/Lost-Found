import "server-only";

import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./env";

let client: ReturnType<typeof createSupabaseClient> | undefined;

/**
 * Klien Supabase tanpa cookie untuk membaca data publik.
 *
 * Wajib dipakai di dalam `unstable_cache` karena cache scope tidak boleh
 * membaca `cookies()` (lihat docs `unstable_cache`). Dengan klien ini hasil
 * query bisa dibagikan antar-request tanpa bergantung pada sesi pengguna.
 * RLS tetap berlaku memakai role `anon`.
 */
export function createPublicClient() {
  if (!client) {
    client = createSupabaseClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        autoRefreshToken: false,
        detectSessionInUrl: false,
        persistSession: false,
      },
    });
  }

  return client;
}
