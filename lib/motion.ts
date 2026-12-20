import type { Transition, Variants } from "motion/react";

/** Spring responsif untuk interaksi kecil (hover, tap, indikator aktif). */
export const SPRING_SNAPPY: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 32,
  mass: 0.8,
};

/** Spring lembut untuk kemunculan panel, kartu, dan transisi langkah. */
export const SPRING_SOFT: Transition = {
  type: "spring",
  stiffness: 260,
  damping: 26,
  mass: 0.9,
};

/** Spring dengan sedikit pantulan untuk aksen playful. */
export const SPRING_BOUNCY: Transition = {
  type: "spring",
  stiffness: 360,
  damping: 22,
  mass: 0.8,
};

/** Easing keluar yang halus untuk animasi berbasis durasi. */
export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Container stagger untuk daftar/grid yang muncul saat masuk viewport. */
export function staggerContainer(delay = 0, stagger = 0.06): Variants {
  return {
    hidden: {},
    show: {
      transition: {
        staggerChildren: stagger,
        delayChildren: delay,
      },
    },
  };
}

/** Item anak dari container stagger. */
export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: SPRING_SOFT,
  },
};

/** Item stagger untuk daftar yang keluar-masuk (mis. menu mobile). */
export const menuItem: Variants = {
  hidden: { opacity: 0, x: 14 },
  show: {
    opacity: 1,
    x: 0,
    transition: SPRING_SNAPPY,
  },
  exit: {
    opacity: 0,
    x: 8,
    transition: { duration: 0.12 },
  },
};
