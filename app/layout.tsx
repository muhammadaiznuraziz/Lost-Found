import type { Metadata } from "next";
import type { ReactNode } from "react";
import localFont from "next/font/local";
import { MotionProvider } from "@/components/motion/motion-provider";
import "./globals.css";

// Font di-host sendiri (self-hosted) agar tidak bergantung pada Google Fonts
// saat build/runtime dan tidak ada flash teks tanpa font.
const plusJakartaSans = localFont({
  src: "./fonts/PlusJakartaSans-latin-var.woff2",
  variable: "--font-plus-jakarta-sans",
  weight: "200 800",
  style: "normal",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "UMCheck — Barang hilang kampus, kembali ke pemiliknya",
    template: "%s · UMCheck",
  },
  description:
    "Platform terpusat untuk melaporkan, mencari, mengklaim, dan mengembalikan barang hilang di lingkungan kampus.",
  applicationName: "UMCheck",
  keywords: ["barang hilang", "barang temuan", "kampus", "lost and found"],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      className={`${plusJakartaSans.variable} h-full antialiased`}
    >
      <body className="flex min-h-dvh flex-col font-sans bg-surface text-ink">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
