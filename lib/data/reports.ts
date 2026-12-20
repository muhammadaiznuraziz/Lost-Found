import "server-only";

import { unstable_cache } from "next/cache";
import { cache } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { createPublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  fetchCategories,
  fetchLocations,
  getCategories,
  getLocations,
  indexById,
} from "./reference";
import type {
  CampusLocation,
  Category,
  Claim,
  ItemDisplayStatus,
  ItemReport,
  ReportPhoto,
  ReportStatusHistory,
  ReportType,
  ReportWithRelations,
} from "@/types";

/** Tag cache untuk daftar & detail laporan publik. */
export const PUBLIC_REPORTS_TAG = "public-reports";
/** Tag cache untuk statistik publik di halaman depan. */
export const PUBLIC_STATS_TAG = "public-stats";

/** Umur cache data publik (detik). RevalidatePath di Server Action tetap memotong TTL ini. */
const PUBLIC_DATA_REVALIDATE = 60;

export const REPORT_COLUMNS = [
  "id",
  "report_number",
  "user_id",
  "report_type",
  "item_name",
  "category_id",
  "description_public",
  "date_occurred",
  "location_id",
  "location_other",
  "dropoff_location_id",
  "contact_preference",
  "report_status",
  "created_at",
  "updated_at",
  "reviewed_by",
  "reviewed_at",
  "rejection_reason",
].join(", ");

export interface ReportQuery {
  q?: string;
  type?: ReportType;
  categoryId?: number;
  locationId?: number;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  pageSize?: number;
}

export const REPORT_PAGE_SIZE = 12;

function escapeSearchTerm(value: string) {
  return value.replace(/[%,()"'\\]/g, " ").replace(/\s+/g, " ").trim();
}

export interface ReportHydrationSource {
  supabase?: SupabaseClient;
  categories?: Category[];
  locations?: CampusLocation[];
  /** Set `false` untuk melewati query foto (daftar admin/dashboard tidak menampilkan foto). */
  includePhotos?: boolean;
}

/**
 * Lengkapi baris laporan dengan relasi (foto, profil, status, kategori, lokasi).
 *
 * `source` dipakai saat pemanggil sudah punya klien sendiri — misalnya di
 * dalam `unstable_cache`, yang tidak boleh memakai klien berbasis cookie.
 * Tanpa `source`, fungsi ini memakai klien request seperti biasa.
 */
export async function hydrateReports(
  rows: ItemReport[],
  source: ReportHydrationSource = {},
): Promise<ReportWithRelations[]> {
  if (rows.length === 0) return [];

  const supabase = source.supabase ?? (await createClient());
  const reportIds = rows.map((row) => row.id);
  const userIds = [...new Set(rows.map((row) => row.user_id))];
  const includePhotos = source.includePhotos !== false;

  const [photosResult, profilesResult, statusResult, categories, locations] =
    await Promise.all([
      includePhotos
        ? supabase
            .from("report_photos")
            .select("*")
            .in("report_id", reportIds)
            .order("sort_order")
        : Promise.resolve({ data: [] }),
      supabase
        .from("public_profiles")
        .select("id, full_name")
        .in("id", userIds),
      supabase
        .from("item_report_status")
        .select("report_id, display_status")
        .in("report_id", reportIds),
      source.categories ?? getCategories(),
      source.locations ?? getLocations(),
    ]);

  const photos = (photosResult.data as ReportPhoto[] | null) ?? [];
  const profiles =
    (profilesResult.data as { id: string; full_name: string }[] | null) ?? [];
  const statuses =
    (statusResult.data as
      | { report_id: string; display_status: ItemDisplayStatus }[]
      | null) ?? [];

  const categoryMap = indexById(categories);
  const locationMap = indexById(locations);
  const profileMap = new Map(profiles.map((profile) => [profile.id, profile]));
  const statusMap = new Map(
    statuses.map((status) => [status.report_id, status.display_status]),
  );

  return rows.map((row) => {
    const displayStatus = statusMap.get(row.id);

    return {
      ...row,
      categories: categoryMap.get(row.category_id) ?? null,
      campus_locations:
        row.location_id != null
          ? (locationMap.get(row.location_id) ?? null)
          : null,
      location_other: row.location_other ?? null,
      dropoff_location: row.dropoff_location_id
        ? (locationMap.get(row.dropoff_location_id) ?? null)
        : null,
      report_photos: photos.filter((photo) => photo.report_id === row.id),
      profiles: profileMap.get(row.user_id) ?? null,
      item_report_status: displayStatus
        ? [{ report_id: row.id, display_status: displayStatus }]
        : [],
    };
  });
}

/** Kunci cache stabil: urutan field selalu sama, nilai kosong dinormalkan. */
function reportQueryKey(query: ReportQuery) {
  return JSON.stringify({
    q: query.q?.trim() ?? "",
    type: query.type ?? "",
    categoryId: query.categoryId ?? 0,
    locationId: query.locationId ?? 0,
    dateFrom: query.dateFrom ?? "",
    dateTo: query.dateTo ?? "",
    page: Math.max(1, query.page ?? 1),
    pageSize: query.pageSize ?? REPORT_PAGE_SIZE,
  });
}

async function fetchPublicReports(
  supabase: SupabaseClient,
  query: ReportQuery,
) {
  const page = Math.max(1, query.page ?? 1);
  const pageSize = query.pageSize ?? REPORT_PAGE_SIZE;

  let request = supabase
    .from("item_reports")
    .select(REPORT_COLUMNS, { count: "exact" })
    .eq("report_status", "ACTIVE");

  if (query.type) request = request.eq("report_type", query.type);
  if (query.categoryId) request = request.eq("category_id", query.categoryId);
  if (query.locationId) request = request.eq("location_id", query.locationId);
  if (query.dateFrom) request = request.gte("date_occurred", query.dateFrom);
  if (query.dateTo) request = request.lte("date_occurred", query.dateTo);

  const term = query.q ? escapeSearchTerm(query.q) : "";
  if (term) {
    request = request.or(
      `item_name.ilike.%${term}%,description_public.ilike.%${term}%`,
    );
  }

  const from = (page - 1) * pageSize;
  const { data, count, error } = await request
    .order("created_at", { ascending: false })
    .range(from, from + pageSize - 1);

  if (error || !data) {
    return {
      items: [] as ReportWithRelations[],
      total: 0,
      page,
      pageSize,
      totalPages: 0,
    };
  }

  const [categories, locations] = await Promise.all([
    fetchCategories(supabase),
    fetchLocations(supabase),
  ]);

  const total = count ?? 0;

  return {
    items: await hydrateReports(data as unknown as ItemReport[], {
      supabase,
      categories,
      locations,
    }),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

/**
 * Daftar laporan publik (status ACTIVE).
 *
 * Hasil di-cache lintas request selama 60 detik memakai klien tanpa cookie,
 * jadi RLS tetap berjalan dengan role `anon`. Server Action yang mengubah
 * laporan sudah memanggil `revalidatePath`, sehingga perubahan admin langsung
 * terlihat tanpa menunggu TTL.
 */
const getCachedPublicReports = unstable_cache(
  async (key: string) =>
    fetchPublicReports(createPublicClient(), JSON.parse(key) as ReportQuery),
  ["public-reports"],
  { tags: [PUBLIC_REPORTS_TAG], revalidate: PUBLIC_DATA_REVALIDATE },
);

export async function getPublicReports(query: ReportQuery = {}) {
  if (!isSupabaseConfigured) {
    return {
      items: [] as ReportWithRelations[],
      total: 0,
      page: Math.max(1, query.page ?? 1),
      pageSize: query.pageSize ?? REPORT_PAGE_SIZE,
      totalPages: 0,
    };
  }

  return getCachedPublicReports(reportQueryKey(query));
}

const getCachedRecentReports = unstable_cache(
  async (limit: number) => {
    const supabase = createPublicClient();
    const { data } = await supabase
      .from("item_reports")
      .select(REPORT_COLUMNS)
      .eq("report_status", "ACTIVE")
      .order("created_at", { ascending: false })
      .limit(limit);

    const [categories, locations] = await Promise.all([
      fetchCategories(supabase),
      fetchLocations(supabase),
    ]);

    return hydrateReports((data as ItemReport[] | null) ?? [], {
      supabase,
      categories,
      locations,
    });
  },
  ["recent-reports"],
  { tags: [PUBLIC_REPORTS_TAG], revalidate: PUBLIC_DATA_REVALIDATE },
);

export async function getRecentReports(limit = 6) {
  if (!isSupabaseConfigured) return [];
  return getCachedRecentReports(limit);
}

/**
 * Ambil satu laporan lengkap dengan relasinya.
 *
 * Dibungkus `cache()` agar `generateMetadata` dan halaman (atau beberapa
 * komponen dalam satu request) berbagi hasil query yang sama.
 */
export const getReportById = cache(
  async (id: string): Promise<ReportWithRelations | null> => {
    if (!isSupabaseConfigured) return null;

    const supabase = await createClient();
    let queryResult = await supabase
      .from("item_reports")
      .select(`${REPORT_COLUMNS}, reference_report_id`)
      .eq("id", id)
      .maybeSingle();

    if (queryResult.error && queryResult.error.code === "42703") {
      queryResult = await supabase
        .from("item_reports")
        .select(REPORT_COLUMNS)
        .eq("id", id)
        .maybeSingle();
    }

    const data = queryResult.data;
    if (!data) return null;

    const row = data as unknown as ItemReport;
    const referenceId = row.reference_report_id ?? null;

    // Jalankan hidrasi, laporan rujukan, dan laporan yang merujuk secara paralel.
    const [hydrated, refData, referencingData] = await Promise.all([
      hydrateReports([row], { supabase, includePhotos: true }),
      (async () => {
        if (!referenceId) return null;
        const { data: ref } = await supabase
          .from("item_reports")
          .select(
            "id, report_number, item_name, report_type, report_status, user_id",
          )
          .eq("id", referenceId)
          .maybeSingle();
        return ref;
      })(),
      (async () => {
        try {
          const { data: referencing, error: refErr } = await supabase
            .from("item_reports")
            .select(REPORT_COLUMNS)
            .eq("reference_report_id", id);
          if (refErr || !referencing) return [];
          return referencing as unknown as ItemReport[];
        } catch {
          // Abaikan jika kolom belum dimigrasi di database
          return [];
        }
      })(),
    ]);

    const report = hydrated[0];
    if (!report) return null;

    if (refData) {
      report.reference_report = refData as ReportWithRelations["reference_report"];
    }

    if (referencingData.length > 0) {
      report.referencing_reports = await hydrateReports(referencingData, {
        supabase,
        includePhotos: false,
      });
    }

    return report;
  },
);

export async function getReportsByIds(
  ids: string[],
  options: { includePhotos?: boolean; supabase?: SupabaseClient } = {},
) {
  if (!isSupabaseConfigured || ids.length === 0) return [];

  const supabase = options.supabase ?? (await createClient());
  const { data } = await supabase
    .from("item_reports")
    .select(REPORT_COLUMNS)
    .in("id", ids);

  return hydrateReports((data as unknown as ItemReport[] | null) ?? [], {
    supabase,
    includePhotos: options.includePhotos ?? false,
  });
}

const getCachedRelatedReports = unstable_cache(
  async (
    reportType: ReportType,
    categoryId: number,
    excludeId: string,
    limit: number,
  ) => {
    const supabase = createPublicClient();
    const { data } = await supabase
      .from("item_reports")
      .select(REPORT_COLUMNS)
      .eq("report_status", "ACTIVE")
      .eq("report_type", reportType)
      .eq("category_id", categoryId)
      .neq("id", excludeId)
      .order("created_at", { ascending: false })
      .limit(limit);

    const [categories, locations] = await Promise.all([
      fetchCategories(supabase),
      fetchLocations(supabase),
    ]);

    return hydrateReports((data as ItemReport[] | null) ?? [], {
      supabase,
      categories,
      locations,
    });
  },
  ["related-reports"],
  { tags: [PUBLIC_REPORTS_TAG], revalidate: PUBLIC_DATA_REVALIDATE },
);

export async function getRelatedReports(
  report: ReportWithRelations,
  limit = 3,
) {
  if (!isSupabaseConfigured) return [];

  return getCachedRelatedReports(
    report.report_type,
    report.category_id,
    report.id,
    limit,
  );
}

export const USER_REPORT_PAGE_SIZE = 10;

export interface UserReportQuery {
  status?: string;
  page?: number;
  pageSize?: number;
  /** Jika diisi, abaikan paginasi dan ambil N laporan terbaru saja. */
  limit?: number;
}

export async function getUserReports(
  userId: string,
  options: UserReportQuery = {},
) {
  if (!isSupabaseConfigured) return [];

  const supabase = await createClient();
  let request = supabase
    .from("item_reports")
    .select(REPORT_COLUMNS)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (options.status) request = request.eq("report_status", options.status);

  if (options.limit) {
    request = request.limit(Math.min(Math.max(1, options.limit), 100));
  } else {
    const pageSize = Math.min(
      Math.max(1, options.pageSize ?? USER_REPORT_PAGE_SIZE),
      50,
    );
    const page = Math.max(1, options.page ?? 1);
    const from = (page - 1) * pageSize;
    request = request.range(from, from + pageSize - 1);
  }

  const { data } = await request;
  return hydrateReports((data as ItemReport[] | null) ?? [], {
    supabase,
    includePhotos: false,
  });
}

const USER_REPORT_STATUSES = [
  "PENDING",
  "NEEDS_REVISION",
  "ACTIVE",
  "REJECTED",
  "CLOSED",
] as const;

/** Hitungan laporan milik pengguna per status untuk tab filter (head count). */
export async function getUserReportCounts(userId: string) {
  const empty = { total: 0, byStatus: {} as Record<string, number> };
  if (!isSupabaseConfigured) return empty;

  const supabase = await createClient();
  const [totalResult, ...statusResults] = await Promise.all([
    supabase
      .from("item_reports")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId),
    ...USER_REPORT_STATUSES.map((status) =>
      supabase
        .from("item_reports")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("report_status", status),
    ),
  ]);

  const byStatus: Record<string, number> = {};
  USER_REPORT_STATUSES.forEach((status, index) => {
    byStatus[status] = statusResults[index].count ?? 0;
  });

  return { total: totalResult.count ?? 0, byStatus };
}

export async function getReportClaims(reportId: string, limit = 50) {
  if (!isSupabaseConfigured) return [];

  const supabase = await createClient();
  const { data } = await supabase
    .from("claims")
    .select(
      "id, claim_number, item_report_id, claimant_id, ownership_description, claim_status, reviewed_by, reviewed_at, rejection_reason, created_at, updated_at",
    )
    .eq("item_report_id", reportId)
    .order("created_at", { ascending: false })
    .limit(Math.min(Math.max(1, limit), 100));

  return (data as Claim[] | null) ?? [];
}

export async function getReportHistory(reportId: string, limit = 50) {
  if (!isSupabaseConfigured) return [];

  const supabase = await createClient();
  const { data } = await supabase
    .from("report_status_history")
    .select(
      "id, report_id, old_status, new_status, changed_by, reason, created_at",
    )
    .eq("report_id", reportId)
    .order("created_at", { ascending: true })
    .limit(Math.min(Math.max(1, limit), 100));

  return (data as ReportStatusHistory[] | null) ?? [];
}

export async function getOwnReportContact(reportId: string) {
  if (!isSupabaseConfigured) return null;

  const supabase = await createClient();
  const { data } = await supabase.rpc("get_own_report_contact", {
    p_report_id: reportId,
  });

  const row = Array.isArray(data) ? data[0] : null;
  return (row as { contact_preference: string; contact_value: string } | null) ??
    null;
}

const PUBLIC_STATS_FALLBACK = {
  totalReports: 0,
  availableItems: 0,
  returnedItems: 0,
  totalUsers: 0,
};

const getCachedPublicStats = unstable_cache(
  async () => {
    const supabase = createPublicClient();
    const { data } = await supabase.rpc("get_public_stats");
    const row = (Array.isArray(data) ? data[0] : null) as {
      total_reports?: number;
      available_items?: number;
      returned_items?: number;
      total_users?: number;
    } | null;

    if (!row) return PUBLIC_STATS_FALLBACK;

    return {
      totalReports: Number(row.total_reports ?? 0),
      availableItems: Number(row.available_items ?? 0),
      returnedItems: Number(row.returned_items ?? 0),
      totalUsers: Number(row.total_users ?? 0),
    };
  },
  ["public-stats"],
  { tags: [PUBLIC_STATS_TAG], revalidate: PUBLIC_DATA_REVALIDATE },
);

export async function getPublicStats() {
  if (!isSupabaseConfigured) return PUBLIC_STATS_FALLBACK;

  return getCachedPublicStats();
}

export async function getStudentStats(userId: string) {
  const stats = {
    lost: 0,
    found: 0,
    activeClaims: 0,
    unreadNotifications: 0,
  };

  if (!isSupabaseConfigured) return stats;

  const supabase = await createClient();

  const [lost, found, claims, notifications] = await Promise.all([
    supabase
      .from("item_reports")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("report_type", "LOST"),
    supabase
      .from("item_reports")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("report_type", "FOUND"),
    supabase
      .from("claims")
      .select("id", { count: "exact", head: true })
      .eq("claimant_id", userId)
      .in("claim_status", ["PENDING", "IN_REVIEW", "APPROVED"]),
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .is("read_at", null),
  ]);

  return {
    lost: lost.count ?? 0,
    found: found.count ?? 0,
    activeClaims: claims.count ?? 0,
    unreadNotifications: notifications.count ?? 0,
  };
}
