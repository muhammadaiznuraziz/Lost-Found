import Link from "next/link";
import Image from "next/image";
import { ViewTransition } from "react";
import { ArrowUpRight, CalendarDays, MapPin, PackageOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  ITEM_STATUS,
  REPORT_STATUS,
  REPORT_TYPE,
  type Tone,
} from "@/lib/constants";
import { publicPhotoUrl } from "@/lib/supabase/storage";
import { formatDate, reportLocationName } from "@/lib/utils";
import { ReturnedStampOverlay, isReturnedStatus } from "./returned-stamp";
import { CardPendingHint } from "./card-pending-hint";
import type { ReportWithRelations } from "@/types";

/** Label ringkas khusus card — halaman detail tetap memakai label panjang. */
const SHORT_TYPE_LABEL: Record<string, string> = {
  LOST: "Hilang",
  FOUND: "Temuan",
};

export function ReportCard({ report }: { report: ReportWithRelations }) {
  const photo =
    report.report_photos?.find((item) => item.is_primary) ??
    report.report_photos?.[0];
  const photoUrl = publicPhotoUrl(photo?.storage_path);
  const displayStatus = report.item_report_status?.[0]?.display_status;
  const returned = isReturnedStatus(displayStatus);

  const typeConfig = REPORT_TYPE[report.report_type];
  const typeLabel =
    SHORT_TYPE_LABEL[report.report_type] ??
    typeConfig?.label ??
    report.report_type;
  const categoryName = report.categories?.name ?? "Tanpa kategori";

  const statusValue =
    displayStatus ??
    (report.report_status === "ACTIVE"
      ? report.report_type === "FOUND"
        ? "Tersedia"
        : "Aktif"
      : report.report_status);

  const statusConfig = ITEM_STATUS[statusValue] ??
    REPORT_STATUS[report.report_status] ?? {
      label: statusValue,
      tone: "neutral" as Tone,
    };

  return (
    <Link
      href={`/laporan/${report.id}`}
      className="group flex h-full flex-col gap-2.5 rounded-2xl border border-line bg-surface p-3.5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-md sm:gap-3.5 sm:rounded-3xl sm:p-5 lg:gap-4 lg:rounded-[28px] lg:p-6"
    >
      {/* 1. Header Informasi: Judul -> Tipe & Kategori -> Lokasi & Tanggal */}
      <div className="flex flex-col gap-2 sm:gap-2.5">
        {/* Judul terkunci 2 baris secara proporsional di tiap breakpoint */}
        <h3 className="line-clamp-2 min-h-[2.45rem] break-words text-sm font-semibold leading-snug tracking-tight text-ink group-hover:text-brand-strong sm:min-h-[3.1rem] sm:text-lg lg:min-h-[3.5rem] lg:text-xl">
          {report.item_name}
        </h3>

        {/* Hanya 2 badge di baris ini (Tipe + Kategori) agar nama kategori tidak terpotong di mobile */}
        <div className="flex items-center gap-1.5 overflow-hidden">
          <Badge
            tone={typeConfig?.tone ?? "neutral"}
            dot={false}
            className="shrink-0 px-2 py-0.5 text-[11px] sm:px-2.5 sm:text-xs"
          >
            {typeLabel}
          </Badge>
          <Badge
            tone="neutral"
            dot={false}
            className="min-w-0 px-2 py-0.5 text-[11px] sm:px-2.5 sm:text-xs"
          >
            <span className="truncate">{categoryName}</span>
          </Badge>
        </div>

        {/* Metadata kompak di mobile, lega di desktop — semua detail tetap utuh */}
        <div className="flex flex-col gap-1 text-xs text-muted sm:gap-1.5 sm:text-sm">
          <span className="flex min-w-0 items-center gap-1.5">
            <MapPin
              className="h-3.5 w-3.5 shrink-0 text-muted/80 sm:h-4 sm:w-4"
              aria-hidden="true"
            />
            <span className="truncate">
              {reportLocationName(report.campus_locations, report.location_other)}
            </span>
          </span>
          <span className="flex items-center gap-1.5">
            <CalendarDays
              className="h-3.5 w-3.5 shrink-0 text-muted/80 sm:h-4 sm:w-4"
              aria-hidden="true"
            />
            <span className="truncate">{formatDate(report.date_occurred)}</span>
          </span>
        </div>
      </div>

      {/* 2. Foto 4:3 + Status Badge (kiri atas) + Aksi Detail (kanan bawah) */}
      <ViewTransition
        name={`report-photo-${report.id}`}
        share="morph"
        default="none"
      >
        <div className="relative mt-auto aspect-[4/3] w-full overflow-hidden rounded-xl bg-surface-2 sm:rounded-2xl">
          {photoUrl ? (
            <Image
              src={photoUrl}
              alt={photo?.alt_text ?? report.item_name}
              fill
              sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 290px, 230px"
              className={`object-cover object-center transition-transform duration-500 group-hover:scale-105 ${
                returned ? "grayscale opacity-70" : ""
              }`}
            />
          ) : (
            <div
              className={`dot-grid flex h-full w-full items-center justify-center ${
                returned ? "opacity-60" : ""
              }`}
            >
              <PackageOpen
                className="h-8 w-8 text-muted/60 sm:h-10 sm:w-10"
                strokeWidth={1.25}
                aria-hidden="true"
              />
            </div>
          )}

          {/* Status dipindah ke overlay foto agar baris badge teks tidak sesak */}
          <div className="absolute left-2 top-2 z-10 sm:left-3 sm:top-3">
            <Badge
              tone={statusConfig.tone}
              dot={true}
              className="bg-surface/95 px-2 py-0.5 text-[11px] shadow-sm backdrop-blur-md sm:px-2.5 sm:text-xs"
            >
              {statusConfig.label}
            </Badge>
          </div>

          {returned && <ReturnedStampOverlay />}

          {/* Tombol Detail: Ikon ringkas di mobile, pil teks + panah di sm+ */}
          <div className="absolute bottom-2 right-2 z-10 flex items-center gap-1 sm:bottom-3 sm:right-3 sm:gap-1.5">
            <span className="hidden h-8 items-center justify-center rounded-full bg-surface/95 px-3.5 text-xs font-semibold text-brand-strong shadow-sm backdrop-blur-md transition-colors group-hover:bg-surface sm:inline-flex lg:h-9 lg:px-4">
              Detail
            </span>
            <span
              aria-hidden="true"
              className="relative inline-flex h-7 w-7 items-center justify-center rounded-full bg-surface/95 text-brand-strong shadow-sm backdrop-blur-md transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:h-8 sm:w-8 lg:h-9 lg:w-9"
            >
              <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <CardPendingHint />
            </span>
          </div>
        </div>
      </ViewTransition>
    </Link>
  );
}
