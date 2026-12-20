import type { Metadata } from "next";
import { getLocations } from "@/lib/data/reference";
import InteractiveMap from "./interactive-map";

export const metadata: Metadata = {
  title: "Peta Kampus",
  description:
    "Denah dan lokasi gedung serta titik penting di lingkungan Universitas Muhammadiyah Cirebon, lengkap dengan daftar lokasi tiap kampus.",
};

// Tidak ada "use client" di sini! Ini jalan di Server.
export default async function CampusMapPage() {
  // Fetch data berjalan aman di server-side, "next/headers" tidak akan crash
  const initialLocations = await getLocations();

  // Passing data murni (JSON) ke komponen Client
  return <InteractiveMap initialLocations={initialLocations} />;
}
