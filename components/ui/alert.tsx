"use client";

import {
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { SPRING_SOFT } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type AlertTone = "info" | "success" | "warning" | "danger";

const config: Record<
  AlertTone,
  { className: string; icon: LucideIcon; iconColor: string }
> = {
  info: {
    className: "border-info/30 bg-info-soft/60 text-info-strong",
    icon: Info,
    iconColor: "text-info-strong",
  },
  success: {
    className: "border-brand/30 bg-brand-soft/60 text-brand-strong",
    icon: CheckCircle2,
    iconColor: "text-brand-strong",
  },
  warning: {
    className: "border-accent/35 bg-accent-soft/60 text-accent-strong",
    icon: AlertTriangle,
    iconColor: "text-accent-strong",
  },
  danger: {
    className: "border-danger/30 bg-danger-soft/60 text-danger-strong",
    icon: XCircle,
    iconColor: "text-danger-strong",
  },
};

export interface AlertProps {
  tone?: AlertTone;
  title?: string;
  children?: ReactNode;
  action?: ReactNode;
  onClose?: () => void;
  className?: string;
}

export function Alert({
  tone = "info",
  title,
  children,
  action,
  onClose,
  className,
}: AlertProps) {
  const { className: toneClass, icon: Icon, iconColor } = config[tone];
  const isDanger = tone === "danger";

  return (
    <motion.div
      role={isDanger ? "alert" : "status"}
      aria-live={isDanger ? "assertive" : "polite"}
      initial={{ opacity: 0, y: -8, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6, scale: 0.985, transition: { duration: 0.16 } }}
      transition={SPRING_SOFT}
      className={cn(
        "relative flex items-start justify-between gap-3 rounded-xl border p-4 text-xs sm:text-sm shadow-sm transition-all",
        toneClass,
        className,
      )}
    >
      <div className="flex items-start gap-3 min-w-0 flex-1">
        <Icon
          className={cn("h-5 w-5 shrink-0 mt-0.5", iconColor)}
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1 space-y-1">
          {title && (
            <h4 className="font-bold leading-tight tracking-tight text-ink">
              {title}
            </h4>
          )}
          {children && (
            <div className="leading-relaxed text-ink-soft break-words">
              {children}
            </div>
          )}
          {action && <div className="pt-2">{action}</div>}
        </div>
      </div>

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 rounded-lg p-1 text-muted transition-colors hover:bg-black/5 hover:text-ink focus:outline-none focus:ring-2 focus:ring-accent/20 dark:hover:bg-white/10"
          aria-label="Tutup pemberitahuan"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </motion.div>
  );
}
