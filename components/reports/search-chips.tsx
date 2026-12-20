"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { SPRING_SNAPPY } from "@/lib/motion";

export interface SearchChip {
  key: string;
  href: string;
  label: string;
  active: boolean;
}

/**
 * Chip filter halaman /cari dengan indikator aktif yang bergeser mulus
 * (shared layout) saat pilihan berubah.
 */
export function SearchChips({ chips }: { chips: SearchChip[] }) {
  return (
    <div className="mt-4 flex gap-2 overflow-x-auto pb-1.5 sm:flex-wrap sm:overflow-visible sm:pb-0 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {chips.map((chip) => (
        <Link
          key={chip.key}
          href={chip.href}
          aria-current={chip.active ? "page" : undefined}
          className={cn(
            "relative shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-colors",
            chip.active
              ? "text-on-brand"
              : "border border-line bg-surface text-ink-soft shadow-2xs hover:bg-surface-2 hover:text-ink",
          )}
        >
          {chip.active ? (
            <motion.span
              layoutId="search-chip-active"
              className="absolute inset-0 rounded-full bg-brand shadow-sm"
              transition={SPRING_SNAPPY}
            />
          ) : null}
          <span className="relative z-10">{chip.label}</span>
        </Link>
      ))}
    </div>
  );
}
