import type { ReactNode } from "react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-brand focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-on-brand focus:shadow-lg"
      >
        Lewati ke konten utama
      </a>
      <SiteHeader />
      {/* pt-24 sm:pt-28 menjamin konten tidak tertutup floating navbar (top-4 + h-12 = 64px) di mobile, tablet, dan desktop */}
      <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col pt-24 sm:pt-28">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
