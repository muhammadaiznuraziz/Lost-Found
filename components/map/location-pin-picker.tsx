"use client";

import Image from "next/image";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { CAMPUS_MAP_SIZE } from "@/lib/constants";

const ZOOM_STEPS = [1, 1.5, 2, 2.5, 3] as const;

export type PinPoint = { x: number; y: number };

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function roundOneDecimal(value: number) {
  return Math.round(value * 10) / 10;
}

/**
 * Pemilih titik pin di atas denah SVG kampus. Admin cukup mengklik denah
 * untuk menaruh/memindahkan pin. Koordinat yang dihasilkan mengikuti viewBox
 * SVG (0..1536 untuk X, 0..990 untuk Y).
 */
export function LocationPinPicker({
  src,
  alt,
  value,
  onChange,
}: {
  src: string;
  alt: string;
  value: PinPoint | null;
  onChange: (value: PinPoint | null) => void;
}) {
  const [zoomIndex, setZoomIndex] = useState(0);
  const mapRef = useRef<HTMLDivElement>(null);

  const zoom = ZOOM_STEPS[zoomIndex];

  function handleMapClick(event: React.MouseEvent<HTMLDivElement>) {
    const rect = mapRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;

    const x = ((event.clientX - rect.left) / rect.width) * CAMPUS_MAP_SIZE.width;
    const y = ((event.clientY - rect.top) / rect.height) * CAMPUS_MAP_SIZE.height;

    onChange({
      x: roundOneDecimal(clamp(x, 0, CAMPUS_MAP_SIZE.width)),
      y: roundOneDecimal(clamp(y, 0, CAMPUS_MAP_SIZE.height)),
    });
  }

  const markerLeft = value
    ? (value.x / CAMPUS_MAP_SIZE.width) * 100
    : 0;
  const markerTop = value ? (value.y / CAMPUS_MAP_SIZE.height) * 100 : 0;

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <span>
          {value
            ? `Pin aktif di x ${value.x}, y ${value.y}. Klik lagi untuk memindahkan.`
            : "Klik denah untuk menaruh pin lokasi."}
        </span>
        <div className="flex items-center gap-1.5">
          {value ? (
            <button
              type="button"
              onClick={() => onChange(null)}
              className="inline-flex h-8 items-center gap-1 rounded-[var(--radius-control)] border border-line-strong bg-surface px-2.5 text-xs font-medium text-danger hover:bg-danger-soft"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden />
              Hapus pin
            </button>
          ) : null}
          <div className="flex flex-col overflow-hidden rounded-full border border-line bg-surface text-ink shadow-sm">
            <button
              type="button"
              onClick={() =>
                setZoomIndex((index) =>
                  Math.min(index + 1, ZOOM_STEPS.length - 1),
                )
              }
              disabled={zoomIndex >= ZOOM_STEPS.length - 1}
              aria-label="Perbesar denah"
              title="Perbesar denah"
              className="flex h-7 w-8 items-center justify-center transition-colors hover:bg-surface-2 disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden />
            </button>
            <span className="h-px w-full bg-line" aria-hidden />
            <button
              type="button"
              onClick={() => setZoomIndex((index) => Math.max(index - 1, 0))}
              disabled={zoomIndex <= 0}
              aria-label="Perkecil denah"
              title="Perkecil denah"
              className="flex h-7 w-8 items-center justify-center transition-colors hover:bg-surface-2 disabled:opacity-40"
            >
              <Minus className="h-3.5 w-3.5" aria-hidden />
            </button>
          </div>
        </div>
      </div>

      <div className="h-[300px] overflow-auto overscroll-contain rounded-xl border border-line bg-surface-2 sm:h-[420px]">
        <div
          ref={mapRef}
          onClick={handleMapClick}
          style={{ width: `${zoom * 100}%` }}
          className="relative cursor-crosshair select-none"
        >
          <Image
            src={src}
            alt={alt}
            width={CAMPUS_MAP_SIZE.width}
            height={CAMPUS_MAP_SIZE.height}
            draggable={false}
            className="block h-auto w-full"
          />
          {value ? (
            <span
              aria-hidden
              className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full"
              style={{ left: `${markerLeft}%`, top: `${markerTop}%` }}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-8 w-8 text-danger drop-shadow-md"
              >
                <path
                  d="M12 22s7-6.2 7-12A7 7 0 1 0 5 10c0 5.8 7 12 7 12Z"
                  fill="currentColor"
                  stroke="#ffffff"
                  strokeWidth="1.6"
                />
                <circle cx="12" cy="10" r="2.6" fill="#ffffff" />
              </svg>
            </span>
          ) : null}
        </div>
      </div>

      <p className="text-[11px] leading-relaxed text-muted">
        Gunakan tombol zoom lalu geser denah bila perlu titik yang lebih presisi.
        Koordinat mengikuti ukuran asli denah (1536 × 990).
      </p>
    </div>
  );
}
