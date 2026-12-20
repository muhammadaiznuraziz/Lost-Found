import "server-only";

import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { Notification } from "@/types";

const NOTIFICATION_COLUMNS =
  "id, user_id, title, message, notification_type, related_report_id, related_claim_id, read_at, created_at";

export async function getNotifications(userId: string, limit = 50) {
  if (!isSupabaseConfigured) return [];

  const safeLimit = Math.min(Math.max(1, limit), 100);
  const supabase = await createClient();
  const { data } = await supabase
    .from("notifications")
    .select(NOTIFICATION_COLUMNS)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(safeLimit);

  return (data as Notification[] | null) ?? [];
}
