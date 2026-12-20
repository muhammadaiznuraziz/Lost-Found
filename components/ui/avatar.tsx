import Image from "next/image";
import { cn, initials } from "@/lib/utils";

/**
 * Hanya URL yang cocok dengan `images.remotePatterns` (atau aset lokal) yang
 * boleh lewat optimizer. Avatar dari provider eksternal lain tetap tampil
 * dengan `unoptimized` supaya tidak error.
 */
function isOptimizable(src: string) {
  return src.startsWith("/") || /^https:\/\/[^/]+\.supabase\.co\//.test(src);
}

export function Avatar({
  name,
  src,
  size = "md",
  className,
}: {
  name?: string | null;
  src?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const sizes = {
    sm: "h-8 w-8 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-14 w-14 text-lg",
  };

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-soft font-semibold text-brand-strong",
        sizes[size],
        className,
      )}
    >
      {src ? (
        <Image
          src={src}
          alt=""
          fill
          sizes="56px"
          unoptimized={!isOptimizable(src)}
          className="object-cover"
        />
      ) : (
        initials(name)
      )}
    </span>
  );
}
