import type { Metadata } from "next";
import PerformanceTabs from "../../components/PerformanceTabs";
import TopNav from "../../components/TopNav";
import { PARTNER_PERFORMANCE_URL } from "../../lib/links";

export const metadata: Metadata = {
  title: "Performa Mitra YPI · Planet Indonesia",
};

// Pola sama dengan Value for Money: web app Apps Script, hanya tampil bila browser sudah login akun Google YPI.
export default function PartnerPerformancePage() {
  return (
    <main className="flex h-screen flex-col bg-[#F7F0EC] text-[#004B5C]">
      <TopNav />
      <PerformanceTabs active="/performance/performa-mitra" />

      <iframe
        src={PARTNER_PERFORMANCE_URL}
        title="Performa Mitra YPI"
        className="w-full flex-1 border-0"
      />
    </main>
  );
}
