"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Bell,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  User,
  type LucideIcon,
} from "lucide-react";
import { logout } from "@/app/actions/auth";
import { Avatar } from "@/components/ui/avatar";
import { SPRING_SNAPPY, staggerContainer, staggerItem } from "@/lib/motion";

const menuList = staggerContainer(0.03, 0.035);

function MenuLink({
  href,
  icon: Icon,
  label,
  onClick,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
  onClick: () => void;
}) {
  return (
    <motion.div variants={staggerItem}>
      <Link
        href={href}
        role="menuitem"
        onClick={onClick}
        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink-soft hover:bg-surface-2 hover:text-ink"
      >
        <Icon className="h-4 w-4" aria-hidden />
        {label}
      </Link>
    </motion.div>
  );
}

export function UserMenu({
  name,
  email,
  role,
  avatarUrl,
}: {
  name: string;
  email: string;
  role: "STUDENT" | "ADMIN";
  avatarUrl?: string | null;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const closeMenu = () => setOpen(false);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="user-menu-panel"
        className="flex cursor-pointer items-center gap-2 rounded-full border border-line-strong bg-surface py-1 pl-1 pr-2.5 transition-colors hover:bg-surface-2"
      >
        <Avatar name={name} src={avatarUrl} size="sm" />
        <span className="hidden max-w-28 truncate text-sm font-medium text-ink sm:block">
          {name.split(" ")[0]}
        </span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={SPRING_SNAPPY}
          className="inline-flex"
        >
          <ChevronDown className="h-4 w-4 text-muted" aria-hidden />
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="user-menu-panel"
            id="user-menu-panel"
            role="menu"
            aria-label="Menu pengguna"
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={SPRING_SNAPPY}
            className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-60 origin-top-right overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-lift)]"
          >
            <div className="border-b border-line px-4 py-3">
              <p className="truncate text-sm font-semibold text-ink">{name}</p>
              <p className="truncate text-xs text-muted">{email}</p>
            </div>
            <motion.nav
              initial="hidden"
              animate="show"
              variants={menuList}
              className="p-1.5"
            >
              <MenuLink
                href="/dashboard"
                icon={LayoutDashboard}
                label="Dashboard Saya"
                onClick={closeMenu}
              />
              <MenuLink
                href="/dashboard/notifikasi"
                icon={Bell}
                label="Notifikasi"
                onClick={closeMenu}
              />
              <MenuLink
                href="/dashboard/profil"
                icon={User}
                label="Profil"
                onClick={closeMenu}
              />
              {role === "ADMIN" ? (
                <MenuLink
                  href="/admin"
                  icon={ShieldCheck}
                  label="Admin Dashboard"
                  onClick={closeMenu}
                />
              ) : null}
              <motion.div variants={staggerItem}>
                <form action={logout}>
                  <button
                    type="submit"
                    role="menuitem"
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-danger hover:bg-danger-soft"
                  >
                    <LogOut className="h-4 w-4" aria-hidden />
                    Keluar
                  </button>
                </form>
              </motion.div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
