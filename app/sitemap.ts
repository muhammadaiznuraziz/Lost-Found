import type { MetadataRoute } from "next";
import { getPublicReports } from "@/lib/data/reports";
import { getSiteUrl } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const now = new Date();

  const routes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${base}/cari`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/peta`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/cara-kerja`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/laporkan`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];

  try {
    const result = await getPublicReports({ pageSize: 100 });
    for (const item of result.items) {
      routes.push({
        url: `${base}/laporan/${item.id}`,
        lastModified: new Date(item.updated_at),
        changeFrequency: "daily",
        priority: 0.7,
      });
    }
  } catch {
    // Abaikan kegagalan database saat build; sitemap tetap berisi rute statis.
  }

  return routes;
}
