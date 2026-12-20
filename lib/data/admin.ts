import "server-only";

import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  CLAIM_COLUMNS,
  getClaimById,
  type ClaimDetail,
} from "./claims";
import {
  getReportsByIds,
  hydrateReports,
  REPORT_COLUMNS,
} from "./reports";
import type {
  AuditLog,
  Claim,
  Handover,
  ItemReport,
  Profile,
  ReportFlag,
  ReportWithRelations,
} from "@/types";

export interface Paginated<T> {
  items: T[];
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

function paginate<T>(
  items: T[],
  total: number,
  page: number,
  pageSize: number,
): Paginated<T> {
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

export async function getAdminStats() {
  const fallback = {
    totalReports: 0,
    pendingReports: 0,
    activeFound: 0,
    pendingClaims: 0,
    completedHandovers: 0,
    openFlags: 0,
  };

  if (!isSupabaseConfigured) return fallback;

  const supabase = await createClient();
  const [total, pending, found, claims, handovers, flags] = await Promise.all([
    supabase
      .from("item_reports")
      .select("id", { count: "exact", head: true }),
    supabase
      .from("item_reports")
      .select("id", { count: "exact", head: true })
      .in("report_status", ["PENDING", "NEEDS_REVISION"]),
    supabase
      .from("item_reports")
      .select("id", { count: "exact", head: true })
      .eq("report_type", "FOUND")
      .eq("report_status", "ACTIVE"),
    supabase
      .from("claims")
      .select("id", { count: "exact", head: true })
      .in("claim_status", ["PENDING", "IN_REVIEW"]),
    supabase
      .from("handovers")
      .select("id", { count: "exact", head: true })
      .eq("handover_status", "COMPLETED"),
    supabase
      .from("report_flags")
      .select("id", { count: "exact", head: true })
      .eq("flag_status", "OPEN"),
  ]);

  return {
    totalReports: total.count ?? 0,
    pendingReports: pending.count ?? 0,
    activeFound: found.count ?? 0,
    pendingClaims: claims.count ?? 0,
    completedHandovers: handovers.count ?? 0,
    openFlags: flags.count ?? 0,
  };
}

export async function getAdminReports(
  filters: {
    status?: string;
    type?: string;
    q?: string;
    page?: number;
    pageSize?: number;
  } = {},
): Promise<Paginated<ReportWithRelations>> {
  const { page, pageSize } = normalizePage(filters.page, filters.pageSize);
  const empty = paginate<ReportWithRelations>([], 0, page, pageSize);
  if (!isSupabaseConfigured) return empty;

  const supabase = await createClient();
  let request = supabase
    .from("item_reports")
    .select(REPORT_COLUMNS, { count: "exact" })
    .order("created_at", { ascending: false });

  if (filters.status) request = request.eq("report_status", filters.status);
  if (filters.type) request = request.eq("report_type", filters.type);
  if (filters.q) {
    const term = escapeSearchTerm(filters.q);
    if (term) {
      request = request.or(
        `item_name.ilike.%${term}%,report_number.ilike.%${term}%`,
      );
    }
  }

  const from = (page - 1) * pageSize;
  const { data, count, error } = await request.range(from, from + pageSize - 1);
  if (error || !data) return empty;

  const items = await hydrateReports(data as unknown as ItemReport[], {
    supabase,
    includePhotos: false,
  });

  return paginate(items, count ?? 0, page, pageSize);
}

export interface AdminClaimItem {
  claim: Claim;
  report: ReportWithRelations | null;
  claimant: Pick<Profile, "id" | "full_name"> | null;
}

export async function getAdminClaims(
  filters: {
    status?: string;
    q?: string;
    page?: number;
    pageSize?: number;
  } = {},
): Promise<Paginated<AdminClaimItem>> {
  const { page, pageSize } = normalizePage(filters.page, filters.pageSize);
  const empty = paginate<AdminClaimItem>([], 0, page, pageSize);
  if (!isSupabaseConfigured) return empty;

  const supabase = await createClient();
  let request = supabase
    .from("claims")
    .select(CLAIM_COLUMNS, { count: "exact" })
    .order("created_at", { ascending: false });

  if (filters.status) request = request.eq("claim_status", filters.status);

  if (filters.q) {
    const term = escapeSearchTerm(filters.q);
    if (term) {
      // Cari berdasarkan nomor klaim atau nama pengklaim.
      const { data: matchingProfiles } = await supabase
        .from("public_profiles")
        .select("id")
        .ilike("full_name", `%${term}%`)
        .limit(50);
      const profileIds = (
        (matchingProfiles as { id: string }[] | null) ?? []
      ).map((profile) => profile.id);

      request = request.or(
        profileIds.length > 0
          ? `claim_number.ilike.%${term}%,claimant_id.in.(${profileIds.join(",")})`
          : `claim_number.ilike.%${term}%`,
      );
    }
  }

  const from = (page - 1) * pageSize;
  const { data, count, error } = await request.range(from, from + pageSize - 1);
  if (error || !data) return empty;

  const claims = (data as unknown as Claim[] | null) ?? [];

  const [reports, profilesResult] = await Promise.all([
    getReportsByIds(
      [...new Set(claims.map((claim) => claim.item_report_id))],
      { supabase, includePhotos: false },
    ),
    claims.length > 0
      ? supabase
          .from("public_profiles")
          .select("id, full_name")
          .in("id", [...new Set(claims.map((claim) => claim.claimant_id))])
      : Promise.resolve({ data: [] }),
  ]);

  const reportMap = new Map(reports.map((report) => [report.id, report]));
  const profileMap = new Map(
    (
      (profilesResult.data as { id: string; full_name: string }[] | null) ?? []
    ).map((profile) => [profile.id, profile]),
  );

  const items = claims.map((claim) => ({
    claim,
    report: reportMap.get(claim.item_report_id) ?? null,
    claimant: profileMap.get(claim.claimant_id) ?? null,
  }));

  return paginate(items, count ?? 0, page, pageSize);
}

export async function getAdminClaimDetail(
  id: string,
): Promise<(ClaimDetail & { adminNotes: string | null }) | null> {
  if (!isSupabaseConfigured) return null;

  const detail = await getClaimById(id);
  if (!detail) return null;

  const supabase = await createClient();
  const [{ data: notes }, { data: profile }] = await Promise.all([
    supabase.rpc("get_claim_admin_notes", { p_claim_id: id }),
    supabase
      .from("profiles")
      .select("id, full_name, email")
      .eq("id", detail.claim.claimant_id)
      .maybeSingle(),
  ]);

  return {
    ...detail,
    claimant:
      (profile as Pick<Profile, "id" | "full_name" | "email"> | null) ??
      detail.claimant,
    adminNotes: (notes as string | null) ?? null,
  };
}

export interface AdminHandoverItem {
  handover: Handover;
  report: ReportWithRelations | null;
  claim: Pick<Claim, "id" | "claim_number" | "claimant_id"> | null;
  claimant: Pick<Profile, "id" | "full_name"> | null;
}

export async function getAdminHandovers(
  filters: {
    status?: string;
    page?: number;
    pageSize?: number;
  } = {},
): Promise<Paginated<AdminHandoverItem>> {
  const { page, pageSize } = normalizePage(filters.page, filters.pageSize);
  const empty = paginate<AdminHandoverItem>([], 0, page, pageSize);
  if (!isSupabaseConfigured) return empty;

  const supabase = await createClient();
  let request = supabase
    .from("handovers")
    .select(
      "id, item_report_id, claim_id, handled_by, handover_location, handover_status, scheduled_at, completed_at, confirmation_notes, received_by, created_at",
      { count: "exact" },
    )
    .order("created_at", { ascending: false });

  if (filters.status) {
    request = request.eq("handover_status", filters.status);
  }

  const from = (page - 1) * pageSize;
  const { data, count, error } = await request.range(from, from + pageSize - 1);
  if (error || !data) return empty;

  const handovers = (data as Handover[] | null) ?? [];

  const reportIds = [...new Set(handovers.map((item) => item.item_report_id))];
  const claimIds = [
    ...new Set(
      handovers
        .map((item) => item.claim_id)
        .filter((id): id is string => Boolean(id)),
    ),
  ];

  const [reports, claimsResult] = await Promise.all([
    getReportsByIds(reportIds, { supabase, includePhotos: false }),
    claimIds.length > 0
      ? supabase
          .from("claims")
          .select("id, claim_number, claimant_id")
          .in("id", claimIds)
      : Promise.resolve({ data: [] }),
  ]);

  const reportMap = new Map(reports.map((report) => [report.id, report]));
  const claims =
    (claimsResult.data as
      | Pick<Claim, "id" | "claim_number" | "claimant_id">[]
      | null) ?? [];
  const claimMap = new Map(claims.map((claim) => [claim.id, claim]));

  const claimantIds = [...new Set(claims.map((claim) => claim.claimant_id))];
  const { data: profiles } =
    claimantIds.length > 0
      ? await supabase
          .from("public_profiles")
          .select("id, full_name")
          .in("id", claimantIds)
      : { data: [] };
  const profileMap = new Map(
    ((profiles as { id: string; full_name: string }[] | null) ?? []).map(
      (profile) => [profile.id, profile],
    ),
  );

  const items = handovers.map((handover) => {
    const claim = handover.claim_id
      ? (claimMap.get(handover.claim_id) ?? null)
      : null;
    return {
      handover,
      report: reportMap.get(handover.item_report_id) ?? null,
      claim,
      claimant: claim ? (profileMap.get(claim.claimant_id) ?? null) : null,
    };
  });

  return paginate(items, count ?? 0, page, pageSize);
}

export async function getAllProfiles(
  options: { page?: number; pageSize?: number } = {},
): Promise<Paginated<Profile>> {
  const { page, pageSize } = normalizePage(options.page, options.pageSize);
  const empty = paginate<Profile>([], 0, page, pageSize);
  if (!isSupabaseConfigured) return empty;

  const supabase = await createClient();
  const from = (page - 1) * pageSize;
  const { data, count, error } = await supabase
    .from("profiles")
    .select(
      "id, full_name, email, student_id, role, avatar_url, created_at, updated_at",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range(from, from + pageSize - 1);

  if (error || !data) return empty;

  return paginate((data as Profile[] | null) ?? [], count ?? 0, page, pageSize);
}

export interface AdminFlagItem {
  flag: ReportFlag;
  report: Pick<ItemReport, "id" | "report_number" | "item_name" | "report_type"> | null;
  reporter: Pick<Profile, "id" | "full_name"> | null;
}

export async function getAdminFlags(
  filters: {
    status?: string;
    page?: number;
    pageSize?: number;
  } = {},
): Promise<Paginated<AdminFlagItem>> {
  const { page, pageSize } = normalizePage(filters.page, filters.pageSize);
  const empty = paginate<AdminFlagItem>([], 0, page, pageSize);
  if (!isSupabaseConfigured) return empty;

  const supabase = await createClient();
  let request = supabase
    .from("report_flags")
    .select(
      "id, report_id, reporter_id, reason, flag_status, reviewed_by, reviewed_at, created_at",
      { count: "exact" },
    )
    .order("created_at", { ascending: false });

  if (filters.status) request = request.eq("flag_status", filters.status);

  const from = (page - 1) * pageSize;
  const { data, count, error } = await request.range(from, from + pageSize - 1);
  if (error || !data) return empty;

  const flags = (data as ReportFlag[] | null) ?? [];
  const reportIds = [...new Set(flags.map((flag) => flag.report_id))];
  const reporterIds = [...new Set(flags.map((flag) => flag.reporter_id))];

  const [reportsResult, profilesResult] = await Promise.all([
    reportIds.length > 0
      ? supabase
          .from("item_reports")
          .select("id, report_number, item_name, report_type")
          .in("id", reportIds)
      : Promise.resolve({ data: [] }),
    reporterIds.length > 0
      ? supabase
          .from("public_profiles")
          .select("id, full_name")
          .in("id", reporterIds)
      : Promise.resolve({ data: [] }),
  ]);

  const reportMap = new Map(
    (
      (reportsResult.data as
        | Pick<ItemReport, "id" | "report_number" | "item_name" | "report_type">[]
        | null) ?? []
    ).map((report) => [report.id, report]),
  );
  const profileMap = new Map(
    (
      (profilesResult.data as { id: string; full_name: string }[] | null) ?? []
    ).map((profile) => [profile.id, profile]),
  );

  const items = flags.map((flag) => ({
    flag,
    report: reportMap.get(flag.report_id) ?? null,
    reporter: profileMap.get(flag.reporter_id) ?? null,
  }));

  return paginate(items, count ?? 0, page, pageSize);
}

export async function getReportFlags(reportId: string) {
  if (!isSupabaseConfigured) return [] as ReportFlag[];

  const supabase = await createClient();
  const { data } = await supabase
    .from("report_flags")
    .select("*")
    .eq("report_id", reportId)
    .order("created_at", { ascending: false })
    .limit(50);

  return (data as ReportFlag[] | null) ?? [];
}

export interface AdminAuditItem {
  log: AuditLog;
  actor: Pick<Profile, "id" | "full_name"> | null;
}

export async function getAdminAuditLogs(limit = 100): Promise<AdminAuditItem[]> {
  if (!isSupabaseConfigured) return [];

  const supabase = await createClient();
  const safeLimit = Math.min(Math.max(1, limit), 200);
  // Jangan ambil kolom jsonb old_value/new_value yang besar & tidak dipakai UI.
  const { data } = await supabase
    .from("audit_logs")
    .select("id, actor_id, entity_type, entity_id, action, reason, created_at")
    .order("created_at", { ascending: false })
    .limit(safeLimit);

  const logs = (data as AuditLog[] | null) ?? [];
  const actorIds = [
    ...new Set(logs.map((log) => log.actor_id).filter(Boolean)),
  ] as string[];

  const { data: profiles } =
    actorIds.length > 0
      ? await supabase
          .from("public_profiles")
          .select("id, full_name")
          .in("id", actorIds)
      : { data: [] };

  const profileMap = new Map(
    ((profiles as { id: string; full_name: string }[] | null) ?? []).map(
      (profile) => [profile.id, profile],
    ),
  );

  return logs.map((log) => ({
    log,
    actor: log.actor_id ? (profileMap.get(log.actor_id) ?? null) : null,
  }));
}
