"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import {
  SPRING_SOFT,
  staggerContainer,
  staggerItem,
} from "@/lib/motion";

type ViewportOptions = {
  once?: boolean;
  amount?: number;
};

const DEFAULT_VIEWPORT: ViewportOptions = { once: true, amount: 0.2 };

/**
 * Membungkus konten agar muncul dengan spring saat masuk viewport.
 * `as` membatasi elemen yang dirender pada tag semantik umum.
 *
 * Catatan: jangan bercabang berdasarkan `useReducedMotion()` saat render
 * karena nilai di server dan client bisa berbeda dan memicu hydration
 * mismatch. Preferensi reduced-motion ditangani oleh `<MotionProvider>`
 * (`MotionConfig reducedMotion="user"`) yang mematikan animasi transform
 * namun tetap membiarkan fade opacity yang ringan.
 */
export function Reveal({
  children,
  className,
  as = "div",
  delay = 0,
  y = 18,
  viewport = DEFAULT_VIEWPORT,
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "section";
  delay?: number;
  y?: number;
  viewport?: ViewportOptions;
}) {
  const Comp = as === "section" ? motion.section : motion.div;

  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewport}
      transition={{ ...SPRING_SOFT, delay }}
    >
      {children}
    </Comp>
  );
}

/**
 * Container stagger: anak-anak `<StaggerItem>` muncul berurutan saat
 * container masuk viewport.
 */
export function StaggerGroup({
  children,
  className,
  as = "div",
  delay = 0,
  stagger = 0.06,
  viewport = DEFAULT_VIEWPORT,
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "section" | "ul";
  delay?: number;
  stagger?: number;
  viewport?: ViewportOptions;
}) {
  const Comp =
    as === "ul" ? motion.ul : as === "section" ? motion.section : motion.div;

  return (
    <Comp
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={viewport}
      variants={staggerContainer(delay, stagger)}
    >
      {children}
    </Comp>
  );
}

/** Item anak dari `<StaggerGroup>`. */
export function StaggerItem({
  children,
  className,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "li";
}) {
  const Comp = as === "li" ? motion.li : motion.div;

  return (
    <Comp className={className} variants={staggerItem}>
      {children}
    </Comp>
  );
}
