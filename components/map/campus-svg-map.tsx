"use client";

import Image from "next/image";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { CAMPUS_MAP_SIZE } from "@/lib/constants";
import { cn } from "@/lib/utils";

/** Level perbesaran peta. Indeks 0 = ukuran penuh (pas dengan lebar wadah). */
const ZOOM_STEPS = [1, 1.5, 2, 2.5, 3] as const;

export type CampusMapPin = {
  id: number;
  name: string;
  building?: string | null;
  /** Koordinat pada viewBox denah (0..1536 untuk X, 0..990 untuk Y). */
  x: number;
  y: number;
};

type DragState = {
  pointerId: number;
  startX: number;
  startY: number;
  scrollLeft: number;
  scrollTop: number;
};

type CampusSvgMapProps = {
  /** Path SVG denah kampus di folder public. */
  src: string;
  alt: string;
  /** Lokasi yang dipasang di atas denah. */
  pins?: CampusMapPin[];
  selectedPinId?: number | null;
  onSelectPin?: (id: number) => void;
};

/**
 * Penampil denah kampus berbasis SVG.
 * SVG kampus berukuran besar, jadi tidak dipotong/dioptimasi ulang oleh
 * image optimizer (Next otomatis menyajikan SVG apa adanya).
 */
export function CampusSvgMap({
  src,
  alt,
  pins = [],
  selectedPinId = null,
  onSelectPin,
}: CampusSvgMapProps) {
  const [zoomIndex, setZoomIndex] = useState(0);
  const [dragging, setDragging] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);

  const zoom = ZOOM_STEPS[zoomIndex];
  const isZoomed = zoomIndex > 0;
  const canZoomIn = zoomIndex < ZOOM_STEPS.length - 1;

  // Saat zoom berubah, arahkan pandangan ke tengah peta agar pengguna tidak
  // "tersesat" di pojok kiri atas.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({
      left: (el.scrollWidth - el.clientWidth) / 2,
      top: (el.scrollHeight - el.clientHeight) / 2,
      behavior: "smooth",
    });
  }, [zoomIndex]);

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    const el = scrollRef.current;
    if (!el || !isZoomed) return;
    if (event.pointerType === "touch" || event.button !== 0) return;
    // Jangan mulai menyeret saat pengguna menekan tombol kontrol.
    if ((event.target as HTMLElement).closest("button")) return;

    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      scrollLeft: el.scrollLeft,
      scrollTop: el.scrollTop,
    };
    el.setPointerCapture(event.pointerId);
    setDragging(true);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const el = scrollRef.current;
    const drag = dragRef.current;
    if (!el || !drag || drag.pointerId !== event.pointerId) return;

    el.scrollLeft = drag.scrollLeft - (event.clientX - drag.startX);
    el.scrollTop = drag.scrollTop - (event.clientY - drag.startY);
  }

  function endDrag(event: React.PointerEvent<HTMLDivElement>) {
    const el = scrollRef.current;
    if (el?.hasPointerCapture(event.pointerId)) {
      el.releasePointerCapture(event.pointerId);
    }
    dragRef.current = null;
    setDragging(false);
  }

  return (
    <div className="relative">
      <div
        ref={scrollRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={endDrag}
        className={cn(
          "relative aspect-[1536/990] w-full touch-pan-x touch-pan-y overflow-auto overscroll-contain bg-surface select-none",
          isZoomed
            ? dragging
              ? "cursor-grabbing"
              : "cursor-grab"
            : "cursor-default",
        )}
      >
        <div style={{ width: `${zoom * 100}%` }} className="relative">
          <Image
            src={src}
            alt={alt}
            width={CAMPUS_MAP_SIZE.width}
            height={CAMPUS_MAP_SIZE.height}
            priority
            draggable={false}
            className="block h-auto w-full"
          />

          {pins.map((pin) => {
            const left = Math.min(
              Math.max((pin.x / CAMPUS_MAP_SIZE.width) * 100, 0),
              100,
            );
            const top = Math.min(
              Math.max((pin.y / CAMPUS_MAP_SIZE.height) * 100, 0),
              100,
            );
            const isSelected = selectedPinId === pin.id;
            const label = pin.building ? `${pin.name}, ${pin.building}` : pin.name;

            return (
              <button
                key={pin.id}
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onSelectPin?.(pin.id);
                }}
                style={{ left: `${left}%`, top: `${top}%` }}
                aria-label={label}
                aria-pressed={isSelected}
                title={label}
                className={cn(
                  "group absolute z-10 flex -translate-x-1/2 -translate-y-full flex-col items-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/50",
                  isSelected ? "z-20" : "",
                )}
              >
                <span
                  className={cn(
                    "pointer-events-none whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-semibold shadow-md transition-colors",
                    isSelected
                      ? "border-brand bg-brand text-on-brand"
                      : "border-line bg-surface/95 text-ink group-hover:border-brand/50",
                  )}
                >
                  {pin.name}
                </span>
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden
                  className={cn(
                    "-mt-0.5 h-6 w-6 drop-shadow-md transition-transform group-hover:scale-110",
                    isSelected ? "text-brand" : "text-danger",
                  )}
                >
                  <path
                    d="M12 22s7-6.2 7-12A7 7 0 1 0 5 10c0 5.8 7 12 7 12Z"
                    fill="currentColor"
                    stroke="#ffffff"
                    strokeWidth="1.6"
                  />
                  <circle cx="12" cy="10" r="2.6" fill="#ffffff" />
                </svg>
              </button>
            );
          })}
        </div>
      </div>

      {/* Kontrol zoom */}
      <div className="absolute right-3 bottom-3 flex flex-col items-center gap-1.5">
        {isZoomed && (
          <button
            type="button"
            onClick={() => setZoomIndex(0)}
            aria-label="Kembalikan ukuran peta"
            title="Kembalikan ukuran peta"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface/95 text-ink-soft shadow-md backdrop-blur transition-colors hover:bg-surface-2 hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden />
          </button>
        )}
        <div className="flex flex-col overflow-hidden rounded-full border border-line bg-surface/95 text-ink shadow-md backdrop-blur">
          <button
            type="button"
            onClick={() =>
              setZoomIndex((index) => Math.min(index + 1, ZOOM_STEPS.length - 1))
            }
            disabled={!canZoomIn}
            aria-label="Perbesar peta"
            title="Perbesar peta"
            className="flex h-9 w-9 items-center justify-center transition-colors hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus className="h-4 w-4" aria-hidden />
          </button>
          <span className="h-px w-full bg-line" aria-hidden />
          <button
            type="button"
            onClick={() => setZoomIndex((index) => Math.max(index - 1, 0))}
            disabled={!isZoomed}
            aria-label="Perkecil peta"
            title="Perkecil peta"
            className="flex h-9 w-9 items-center justify-center transition-colors hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Minus className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </div>

      {/* Indikator skala */}
      <span className="pointer-events-none absolute bottom-3 left-3 rounded-full border border-line/60 bg-surface/90 px-2.5 py-1 text-[11px] font-semibold text-muted shadow-sm backdrop-blur">
        {Math.round(zoom * 100)}%
      </span>
    </div>
  );
}
