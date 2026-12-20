"use client";

import dynamic from "next/dynamic";
import { MapPinned } from "lucide-react";
import type { CampusLocation } from "@/types";

const CampusMap = dynamic(() => import("./campus-map"), {
  ssr: false,
  loading: () => (
    <div className="dot-grid flex h-full min-h-[350px] w-full flex-col items-center justify-center gap-2 text-muted sm:min-h-[480px]">
      <MapPinned className="h-8 w-8" aria-hidden />
      <p className="text-sm">Memuat peta kampus...</p>
    </div>
  ),
});

type CampusMapProps = {
  locations: CampusLocation[];
  defaultCenter?: { latitude: number; longitude: number };
  defaultZoom?: number;
  showPopup?: boolean;
  campusId?: "1" | "2" | "3";
};

export function CampusMapClient({
  locations,
  defaultCenter,
  defaultZoom,
  showPopup = false,
  campusId,
}: CampusMapProps) {
  return (
    <CampusMap
      locations={locations}
      defaultCenter={defaultCenter}
      defaultZoom={defaultZoom}
      showMarkerPopup={showPopup}
    />
  );
}
