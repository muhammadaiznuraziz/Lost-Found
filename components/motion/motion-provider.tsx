"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/**
 * Memberi tahu seluruh animasi `motion` agar menghormati preferensi
 * `prefers-reduced-motion` pengguna: animasi transform/layout dimatikan,
 * sementara perubahan opacity tetap halus.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
