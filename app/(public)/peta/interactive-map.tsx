"use client";

import Link from "next/link";
import {
  ChevronRight,
  ExternalLink,
  MapPin,
  MapPinned,
  Navigation,
} from "lucide-react";
import { useMemo, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { CampusSvgMap } from "@/components/map/campus-svg-map";
import { SearchInput } from "@/components/ui/search-input";
import { UMC_CAMPUS_COORDINATES } from "@/lib/constants";
import type { CampusLocation } from "@/types";

type CampusKey = keyof typeof UMC_CAMPUS_COORDINATES;

const CAMPUS_KEYS = ["KAMPUS_1", "KAMPUS_2", "KAMPUS_3"] as const;

const CAMPUS_DETAILS: Record<
  CampusKey,
  { label: string; area: string; mapSrc: string | null }
> = {
  KAMPUS_1: { label: "Kampus 1", area: "Tuparev, Cirebon", mapSrc: null },
  KAMPUS_2: {
    label: "Kampus 2",
    area: "Watubelah, Cirebon",
    mapSrc: "/kampus/kampus2.svg",
  },
  KAMPUS_3: { label: "Kampus 3", area: "Pengembangan UMC", mapSrc: null },
};

// Helper pencocokan kampus yang akurat (di luar komponen agar referensinya stabil)
function matchCampus(locName: string, campusKey: CampusKey) {
  const targetNumber = campusKey.split("_")[1]; // "1", "2", atau "3"
  const lower = locName.toLowerCase();
  if (targetNumber === "1")
    return (
      lower.includes("kampus 1") ||
      lower.includes("tuparev") ||
      lower.includes("rektorat")
    );
  if (targetNumber === "2")
    return lower.includes("kampus 2") || lower.includes("watubelah");
  if (targetNumber === "3") return lower.includes("kampus 3");
  return true;
}

/**
 * Utamakan kolom `campus` (diisi admin lewat /admin/lokasi). Nama lokasi seed
 * tidak selalu memuat kata "Kampus 2", jadi pencocokan nama hanya dipakai
 * sebagai fallback untuk database yang belum menjalankan migrasi 0015.
 */
function matchesCampus(loc: CampusLocation, campusKey: CampusKey) {
  if (loc.campus != null) {
    return String(loc.campus) === campusKey.split("_")[1];
  }
  return matchCampus(loc.name, campusKey);
}

function googleMapsUrl(campusKey: CampusKey) {
  const { lat, lng } = UMC_CAMPUS_COORDINATES[campusKey];
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

/** Panel pengganti untuk kampus yang belum punya denah SVG. */
function CampusMapUnavailable({ campusKey }: { campusKey: CampusKey }) {
  const detail = CAMPUS_DETAILS[campusKey];

  return (
    <div className="flex aspect-[1536/990] w-full flex-col items-center justify-center gap-3 bg-surface-2/60 px-6 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand-strong">
        <MapPinned className="h-6 w-6" aria-hidden />
      </span>
      <div className="space-y-1">
        <p className="text-sm font-semibold text-ink">
          Denah {detail.label} belum tersedia
        </p>
        <p className="max-w-sm text-xs text-muted">
          Saat ini peta denah hanya tersedia untuk Kampus 2. Untuk navigasi ke{" "}
          {detail.label} ({detail.area}), buka lokasinya di Google Maps.
        </p>
      </div>
      <a
        href={googleMapsUrl(campusKey)}
        target="_blank"
        rel="noreferrer"
        className={buttonVariants({ variant: "secondary", size: "sm" })}
      >
        <ExternalLink className="h-4 w-4" aria-hidden />
        Buka di Google Maps
      </a>
    </div>
  );
}

export default function InteractiveMap({
  initialLocations,
}: {
  initialLocations: CampusLocation[];
}) {
  const [selectedCampus, setSelectedCampus] = useState<CampusKey>("KAMPUS_2");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPinId, setSelectedPinId] = useState<number | null>(null);

  const detail = CAMPUS_DETAILS[selectedCampus];

  // Filter gabungan (Kampus + Search Query)
  const filteredLocations = useMemo(() => {
    return initialLocations.filter((loc) => {
      const isCampusMatch = matchesCampus(loc, selectedCampus);

      if (!searchQuery) return isCampusMatch;

      const query = searchQuery.toLowerCase();
      const isSearchMatch =
        loc.name.toLowerCase().includes(query) ||
        (loc.building?.toLowerCase().includes(query) ?? false) ||
        (loc.description?.toLowerCase().includes(query) ?? false);

      return isCampusMatch && isSearchMatch;
    });
  }, [initialLocations, selectedCampus, searchQuery]);

  const activePins = useMemo(
    () =>
      filteredLocations
        .filter((loc) => loc.pin_x != null && loc.pin_y != null)
        .map((loc) => ({
          id: loc.id,
          name: loc.name,
          building: loc.building,
          x: Number(loc.pin_x),
          y: Number(loc.pin_y),
        })),
    [filteredLocations],
  );

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 pb-6 sm:pb-10">
      {/* Header */}
      <header className="flex items-center justify-between pb-2">
        <div>
          <p className="text-xs font-semibold text-accent-strong uppercase tracking-wider">
            Universitas Muhammadiyah Cirebon
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Peta Kampus Interaktif
          </h1>
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-surface shadow-sm border border-line text-ink">
          <MapPin className="h-5 w-5 text-brand" />
        </span>
      </header>

      {/* Main Map Section */}
      <section className="overflow-hidden rounded-[24px] border border-line bg-surface shadow-md sm:rounded-[32px]">
        {/* Toolbar: pemilih kampus + pencarian */}
        <div className="flex flex-col gap-2.5 border-b border-line p-3 sm:flex-row sm:items-center">
          <div
            className="flex items-center gap-1 self-start rounded-full bg-surface-2 p-1"
            role="group"
            aria-label="Pilih kampus"
          >
            {CAMPUS_KEYS.map((key) => {
              const isActive = selectedCampus === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedCampus(key)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-brand text-on-brand shadow-xs"
                      : "text-ink-soft hover:bg-surface hover:text-ink"
                  }`}
                  aria-label={`Pilih ${CAMPUS_DETAILS[key].label}`}
                  aria-pressed={isActive}
                >
                  {CAMPUS_DETAILS[key].label.replace("Kampus ", "K")}
                </button>
              );
            })}
          </div>

          <div className="sm:ml-auto sm:w-64">
            <SearchInput
              placeholder="Cari gedung/lokasi..."
              onChange={setSearchQuery}
            />
          </div>
        </div>

        {detail.mapSrc ? (
          <CampusSvgMap
            src={detail.mapSrc}
            alt={`Denah ${detail.label} Universitas Muhammadiyah Cirebon`}
            pins={activePins}
            selectedPinId={selectedPinId}
            onSelectPin={(id) =>
              setSelectedPinId((current) => (current === id ? null : id))
            }
          />
        ) : (
          <CampusMapUnavailable campusKey={selectedCampus} />
        )}

        {/* Keterangan kampus */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-3.5 py-2.5 text-[11px] text-muted sm:text-xs">
          <span className="flex items-center gap-2 font-semibold text-ink-soft">
            <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden />
            {detail.label} · {detail.area}
          </span>
          <span>
            {detail.mapSrc
              ? activePins.length > 0
                ? `${activePins.length} pin lokasi · klik pin untuk menandai`
                : "Geser peta atau gunakan tombol zoom"
              : "Denah detail belum tersedia"}
          </span>
        </div>
      </section>

      {/* Locations List */}
      <section className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <h3 className="text-xs sm:text-sm font-semibold text-muted uppercase tracking-wider">
            Lokasi Terdaftar ({detail.label})
          </h3>
          <span className="text-xs text-muted">
            {filteredLocations.length} Titik ditemukan
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {filteredLocations.map((location) => {
            const hasPin =
              detail.mapSrc != null &&
              location.pin_x != null &&
              location.pin_y != null;
            const isSelected = selectedPinId === location.id;

            return (
              <button
                key={location.id}
                type="button"
                onClick={() => {
                  if (!hasPin) return;
                  setSelectedPinId((current) =>
                    current === location.id ? null : location.id,
                  );
                }}
                aria-pressed={hasPin ? isSelected : undefined}
                className={`group flex w-full items-center justify-between rounded-2xl border bg-surface p-3.5 sm:p-4 text-left transition-all shadow-2xs ${
                  isSelected
                    ? "border-brand ring-2 ring-brand/25"
                    : "border-line hover:border-brand/40"
                } ${hasPin ? "cursor-pointer" : "cursor-default"}`}
              >
                <span className="flex items-center gap-3.5">
                  <span
                    className={`flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl ${
                      isSelected
                        ? "bg-brand text-on-brand"
                        : "bg-brand-soft text-brand-strong"
                    }`}
                  >
                    <MapPin className="h-4 w-4 sm:h-5 sm:w-5" />
                  </span>
                  <span>
                    <span className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-ink">
                      {location.name}
                      {hasPin ? (
                        <span className="rounded-full bg-brand-soft px-1.5 py-0.5 text-[10px] font-semibold text-brand-strong">
                          Di peta
                        </span>
                      ) : null}
                    </span>
                    {location.building && (
                      <span className="mt-0.5 block text-[11px] sm:text-xs text-muted">
                        {location.building}
                      </span>
                    )}
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 text-muted transition-transform group-hover:translate-x-0.5" />
              </button>
            );
          })}

          {filteredLocations.length === 0 && (
            <div className="col-span-full rounded-2xl border border-dashed border-line p-8 text-center text-xs sm:text-sm text-muted">
              Tidak ada lokasi terdaftar di {detail.label}
              {searchQuery ? ` dengan kata kunci "${searchQuery}"` : ""}.
            </div>
          )}
        </div>
      </section>

      {/* Action Banner */}
      <section className="rounded-2xl border border-brand/20 bg-brand-soft/30 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-white">
            <Navigation className="h-4 w-4" />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs sm:text-sm font-semibold text-ink">
              Menemukan Barang di Area Kampus?
            </h4>
            <p className="text-[11px] sm:text-xs text-muted">
              Laporkan segera atau serahkan ke pos satpam terdekat di Kampus 1,
              2, atau 3.
            </p>
          </div>
        </div>
        <Link
          href="/laporkan?type=FOUND"
          className={buttonVariants({
            size: "sm",
            className:
              "mt-3 w-full rounded-full bg-brand text-white hover:bg-brand-strong font-semibold shadow-xs text-xs sm:text-sm",
          })}
        >
          Laporkan barang temuan
        </Link>
      </section>
    </div>
  );
}
