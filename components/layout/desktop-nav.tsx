"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { NAV_LINKS } from "@/lib/constants";
import { SPRING_SNAPPY } from "@/lib/motion";
import { cn } from "@/lib/utils";

function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Navigasi utama desktop dengan indikator aktif yang berpindah halus
 * antar tautan menggunakan shared layout spring.
 */
export function DesktopNav() {
  const pathname = usePathname();

  return (
    <nav className="flex items-center gap-6" aria-label="Navigasi utama">
      {NAV_LINKS.map((link) => {
        const active = isActivePath(pathname, link.href);

        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative py-1 text-sm font-semibold transition-colors hover:text-brand-strong",
              active ? "text-brand-strong" : "text-brand",
            )}
          >
            {link.label}
            {active ? (
              <motion.span
                layoutId="site-nav-active"
                className="absolute -bottom-0.5 left-0 right-0 h-0.5 rounded-full bg-brand"
                transition={SPRING_SNAPPY}
              />
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
