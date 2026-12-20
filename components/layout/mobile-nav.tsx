"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Menu, Plus, X } from "lucide-react";
import { logout } from "@/app/actions/auth";
import { Logo } from "@/components/ui/logo";
import { NAV_LINKS } from "@/lib/constants";
import {
  SPRING_SNAPPY,
  SPRING_SOFT,
  menuItem,
  staggerContainer,
} from "@/lib/motion";

const mobileList = staggerContainer(0.04, 0.045);

export function MobileNav({
  isLoggedIn,
  isAdmin,
}: {
  isLoggedIn: boolean;
  isAdmin: boolean;
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  const isHomePage = pathname === "/";

  // Tutup menu dengan tombol Escape
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const handleBack = () => {
    setOpen(false);
    router.back();
  };

  return (
    <div
      className={`fixed top-4 left-4 right-4 z-50 flex items-center pointer-events-none lg:hidden ${
        isHomePage ? "justify-end" : "justify-between"
      }`}
    >
      {/* Tombol Kembali (Sembunyi jika di Beranda) */}
      {!isHomePage && (
        <motion.button
          type="button"
          onClick={handleBack}
          aria-label="Kembali ke halaman sebelumnya"
          whileTap={{ scale: 0.92 }}
          transition={SPRING_SNAPPY}
          className="pointer-events-auto flex h-12 w-12 items-center justify-center rounded-full bg-surface text-brand shadow-lg"
        >
          <ArrowLeft className="h-6 w-6 stroke-[2.5]" />
        </motion.button>
      )}

      {/* Group Kapsul Logo & Pemicu Menu */}
      <div className="pointer-events-auto flex items-center gap-0">
        <div className="flex h-12 items-center justify-center rounded-full bg-surface px-8 shadow-lg backdrop-blur-md">
          <Logo />
        </div>

        <div className="relative h-12 w-12">
          {/* Pemicu: berbagi layoutId dengan panel agar morph saat dibuka/ditutup */}
          {!open && (
            <motion.button
              layoutId="mobile-nav-morph"
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="mobile-nav-panel"
              aria-label="Buka menu"
              whileTap={{ scale: 0.92 }}
              transition={SPRING_SNAPPY}
              className="absolute inset-0 flex h-12 w-12 items-center justify-center rounded-full bg-surface text-brand shadow-lg"
            >
              <Menu className="h-6 w-6 stroke-[2.5]" />
            </motion.button>
          )}

          <AnimatePresence>
            {open && (
              <>
                {/* Penangkap klik di luar menu */}
                <motion.button
                  key="mobile-nav-backdrop"
                  type="button"
                  aria-label="Tutup menu"
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="fixed inset-0 z-40 cursor-default"
                />

                <motion.div
                  key="mobile-nav-panel"
                  id="mobile-nav-panel"
                  layoutId="mobile-nav-morph"
                  role="dialog"
                  aria-label="Menu navigasi"
                  transition={SPRING_SOFT}
                  initial={{ opacity: 0.7 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.14 } }}
                  className="absolute right-0 top-15 z-50 w-[250px] origin-top-right overflow-hidden rounded-3xl border border-line/40 bg-surface shadow-2xl"
                >
                  <div className="flex items-center justify-between px-5 pb-1 pt-4">
                    <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted">
                      Menu
                    </span>
                    <button
                      type="button"
                      onClick={() => setOpen(false)}
                      aria-label="Tutup menu"
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-2 text-ink-soft transition-colors hover:bg-brand-soft hover:text-brand-strong"
                    >
                      <X className="h-4 w-4 stroke-[2.5]" />
                    </button>
                  </div>

                  <motion.nav
                    initial="hidden"
                    animate="show"
                    exit="hidden"
                    variants={mobileList}
                    className="flex flex-col gap-3.5 px-5 pb-5 pt-2"
                  >
                    {NAV_LINKS.map((link) => (
                      <motion.div key={link.href} variants={menuItem}>
                        <Link
                          href={link.href}
                          onClick={() => setOpen(false)}
                          className="block text-base font-semibold text-brand transition-opacity hover:opacity-80"
                        >
                          {link.label}
                        </Link>
                      </motion.div>
                    ))}

                    <motion.div variants={menuItem}>
                      <Link
                        href="/laporkan"
                        onClick={() => setOpen(false)}
                        className="inline-flex w-full items-center justify-center rounded-full bg-brand px-4 py-2 text-sm font-semibold text-on-brand shadow-sm transition-transform hover:opacity-90 active:scale-95"
                      >
                        <Plus className="h-4 w-4 stroke-[3]" aria-hidden />
                        Laporkan
                      </Link>
                    </motion.div>

                    {isLoggedIn ? (
                      <>
                        <motion.div variants={menuItem}>
                          <Link
                            href="/dashboard"
                            onClick={() => setOpen(false)}
                            className="block text-base font-semibold text-brand transition-opacity hover:opacity-80"
                          >
                            Dashboard Saya
                          </Link>
                        </motion.div>
                        {isAdmin && (
                          <motion.div variants={menuItem}>
                            <Link
                              href="/admin"
                              onClick={() => setOpen(false)}
                              className="block text-base font-semibold text-brand transition-opacity hover:opacity-80"
                            >
                              Admin Dashboard
                            </Link>
                          </motion.div>
                        )}
                        <motion.div variants={menuItem}>
                          <form action={logout}>
                            <button
                              type="submit"
                              className="w-full text-left text-base font-semibold text-danger transition-opacity hover:opacity-80"
                            >
                              Keluar
                            </button>
                          </form>
                        </motion.div>
                      </>
                    ) : (
                      <motion.div variants={menuItem}>
                        <Link
                          href="/login"
                          onClick={() => setOpen(false)}
                          className="inline-flex w-full items-center justify-center rounded-full bg-brand px-4 py-2 text-sm font-semibold text-on-brand shadow-sm transition-transform hover:opacity-90 active:scale-95"
                        >
                          Login
                        </Link>
                      </motion.div>
                    )}
                  </motion.nav>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
