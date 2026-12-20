"use client";

import { useEffect, useRef, useState } from "react";
import {
  animate,
  useInView,
  useMotionValue,
  useReducedMotion,
  useMotionValueEvent,
} from "motion/react";
import { cn } from "@/lib/utils";
import { EASE_OUT } from "@/lib/motion";

/**
 * Angka yang "berputar" naik dari 0 ke nilai akhir saat terlihat di layar.
 * Nilai akhir tetap tersedia untuk pembaca layar lewat teks sr-only.
 *
 * Render awal selalu 0 (sama di server dan client) agar hidrasi tidak
 * mismatch; preferensi reduced-motion baru dibaca di dalam effect.
 */
export function RollingNumber({
  value,
  className,
  decimals = 0,
  duration = 1.1,
  suffix = "",
}: {
  value: number;
  className?: string;
  decimals?: number;
  duration?: number;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const reduce = useReducedMotion();
  const safeValue = Number.isFinite(value) ? value : 0;
  const count = useMotionValue(0);
  const [display, setDisplay] = useState(0);

  useMotionValueEvent(count, "change", (latest) => {
    setDisplay(latest);
  });

  useEffect(() => {
    if (reduce) {
      count.set(safeValue);
      return;
    }
    if (!inView) return;

    const controls = animate(count, safeValue, {
      duration,
      ease: EASE_OUT,
    });
    return () => controls.stop();
  }, [count, duration, inView, reduce, safeValue]);

  const format = (input: number) =>
    `${input.toLocaleString("id-ID", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}${suffix}`;

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      <span aria-hidden="true">{format(display)}</span>
      <span className="sr-only">{format(safeValue)}</span>
    </span>
  );
}
