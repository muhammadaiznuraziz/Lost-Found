"use client";

import { useEffect, useState } from "react";
import type { CampusLocation } from "@/types";

export interface UseCampusFilterResult {
  filteredLocations: CampusLocation[];
}

export function useCampusFilter(
  locations: CampusLocation[],
  campusId: "1" | "2" | "3",
  searchQuery: string,
): UseCampusFilterResult {
  const [filteredLocations, setFilteredLocations] = useState<CampusLocation[]>(
    locations,
  );

  // Filter berdasarkan query pencarian
  useEffect(() => {
    if (!locations.length || !searchQuery) {
      setFilteredLocations(locations);
      return;
    }

    const query = searchQuery.toLowerCase();
    const searchFiltered = locations.filter(
      (location) =>
        location.name.toLowerCase().includes(query) ||
        (location.building && location.building.toLowerCase().includes(query)) ||
        (location.description &&
          location.description.toLowerCase().includes(query))
    );
    setFilteredLocations(searchFiltered);
  }, [locations, searchQuery]);

  // Filter berdasarkan kampus terpilih
  useEffect(() => {
    if (!locations.length) {
      setFilteredLocations([]);
      return;
    }

    const campusFilter = campusId === "1"
      ? (loc: CampusLocation) =>
          loc.name.toLowerCase().startsWith("rektorat") ||
          loc.name.toLowerCase().includes("kampus 1")
      : campusId === "3"
        ? (loc: CampusLocation) =>
            loc.name.toLowerCase().includes("kampus 3") ||
            loc.name.toLowerCase().startsWith("fakultas")
        : (loc: CampusLocation) => true; // Kampus 2: semua

    const filtered = locations.filter(campusFilter);
    setFilteredLocations(filtered);
  }, [locations, campusId]);

  return { filteredLocations };
}