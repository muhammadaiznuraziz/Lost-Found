"use client";

import { useLinkStatus } from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { SPRING_SNAPPY } from "@/lib/motion";

/**
 * Titik indikator kecil pada tombol "Detail" kartu laporan saat navigasi
 * menuju halaman detail masih berjalan. Karena rute detail sengaja tidak
 * memakai `loading.tsx` (agar morph foto antar-rute bisa berpasangan),
 * indikator ini memberi umpan balik tanpa mengganti halaman saat loading.
 */
export function CardPendingHint() {
  const { pending } = useLinkStatus();

  return (
    <AnimatePresence>
      {pending ? (
        <motion.span
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.4 }}
          transition={SPRING_SNAPPY}
          data-card-pending="true"
          className="pointer-events-none absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-accent ring-2 ring-surface"
        />
      ) : null}
    </AnimatePresence>
  );
}
