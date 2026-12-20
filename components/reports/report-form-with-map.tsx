"use client";

import Link from "next/link";
import { MapPinned } from "lucide-react";
import { useMemo, useState } from "react";
import { CampusSvgMap, type CampusMapPin } from "@/components/map/campus-svg-map";
import { ReportForm } from "@/components/reports/report-form";
import { CAMPUS_MAP_SOURCES, OTHER_LOCATION_VALUE } from "@/lib/constants";
import type {
  CampusLocation,
  Category,
  ReportType,
  ReportWithRelations,
} from "@/types";

/** Denah yang tersedia saat ini sama dengan default halaman Peta Kampus. */
const MAP_CAMPUS = 2;

function isMapCampus(location: CampusLocation) {
  if (location.campus != null) {
    return String(location.campus) === String(MAP_CAMPUS);
  }
  const name = location.name.toLowerCase();
  return name.includes("kampus 2") || name.includes("watubelah");
}

/**
 * Formulir laporan dengan peta denah kampus di sisi kanan (komponen yang
 * sama dengan halaman /peta). Memilih pin pada peta akan memilih lokasi
 * terkait pada dropdown formulir.
 */
export function ReportFormWithMap({
  type,
  categories,
  locations,
  defaultEmail,
  referenceReport,
}: {
  type: ReportType;
  categories: Category[];
  locations: CampusLocation[];
  defaultEmail: string;
  referenceReport?: ReportWithRelations | null;
}) {
  const [selectedLocationId, setSelectedLocationId] = useState("");

  const pins = useMemo<CampusMapPin[]>(
    () =>
      locations
        .filter(
          (location) =>
            isMapCampus(location) &&
            location.pin_x != null &&
            location.pin_y != null,
        )
        .map((location) => ({
          id: location.id,
          name: location.name,
          building: location.building,
          x: Number(location.pin_x),
          y: Number(location.pin_y),
        })),
    [locations],
  );

  const selectedPinId =
    selectedLocationId &&
    selectedLocationId !== OTHER_LOCATION_VALUE &&
    /^\d+$/.test(selectedLocationId)
      ? Number(selectedLocationId)
      : null;

  const mapSrc = CAMPUS_MAP_SOURCES[MAP_CAMPUS] ?? "/kampus/kampus2.svg";

  return (
    <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <main className="rounded-2xl border border-line bg-surface p-4.5 shadow-sm sm:p-6 md:p-8">
        <ReportForm
          type={type}
          categories={categories}
          locations={locations}
          defaultEmail={defaultEmail}
          referenceReport={referenceReport}
          locationValue={selectedLocationId}
          onLocationValueChange={setSelectedLocationId}
        />
      </main>

      <aside className="lg:sticky lg:top-24">
        <section className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-accent-strong">
                Universitas Muhammadiyah Cirebon
              </p>
              <h2 className="text-sm font-bold tracking-tight text-ink">
                Peta Kampus 2
              </h2>
            </div>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand-strong">
              <MapPinned className="h-4 w-4" aria-hidden />
            </span>
          </div>

          <CampusSvgMap
            src={mapSrc}
            alt="Denah Kampus 2 Universitas Muhammadiyah Cirebon"
            pins={pins}
            selectedPinId={selectedPinId}
            onSelectPin={(id) => setSelectedLocationId(String(id))}
          />

          <div className="space-y-1.5 border-t border-line px-4 py-3 text-[11px] leading-relaxed text-muted">
            <p>
              Klik pin pada denah untuk memilih lokasi di formulir. Geser peta
              atau gunakan tombol zoom untuk melihat area lain.
            </p>
            <Link
              href="/peta"
              className="inline-flex font-semibold text-brand hover:text-brand-strong"
            >
              Buka Peta Kampus lengkap
            </Link>
          </div>
        </section>
      </aside>
    </div>
  );
}
