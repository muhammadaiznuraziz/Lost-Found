"use client";

import { MapPin, ChevronRight } from "lucide-react";
import { useState } from "react";

export interface FilterPillsProps {
  campusId: "1" | "2" | "3";
  setCampusId: (id: "1" | "2" | "3") => void;
}

export function FilterPills({
  campusId,
  setCampusId,
}: FilterPillsProps) {
  return (
    <div className="flex flex-wrap gap-2 pt-1">
      <span
        onClick={() => setCampusId("1")}
        className={`rounded-full bg-surface border border-line px-3.5 py-1.5 text-xs font-medium text-ink shadow-xs ${
          campusId === "1"
            ? "bg-brand-strong text-white border-brand"
            : ""
        }`}
        aria-label="Filter Kampus 1">
        Kampus 1
      </span>
      <span
        onClick={() => setCampusId("2")}
        className={`rounded-full bg-surface border border-line px-3.5 py-1.5 text-xs font-medium text-ink shadow-xs ${
          campusId === "2"
            ? "bg-brand-strong text-white border-brand"
            : ""
        }`}
        aria-label="Filter Kampus 2">
        Kampus 2
      </span>
      <span
        onClick={() => setCampusId("3")}
        className={`rounded-full bg-surface border border-line px-3.5 py-1.5 text-xs font-medium text-ink shadow-xs ${
          campusId === "3"
            ? "bg-brand-strong text-white border-brand"
            : ""
        }`}
        aria-label="Filter Kampus 3">
        Kampus 3
      </span>
    </div>
  );
}