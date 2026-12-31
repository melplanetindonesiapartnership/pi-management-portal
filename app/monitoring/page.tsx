import type { Metadata } from "next";
import TopNav from "../components/TopNav";
import { MediaCard, PageHeader } from "../components/ui";

export const metadata: Metadata = {
  title: "Monitoring · Planet Indonesia",
};

type MonitoringTool = {
  href: string;
  label: string;
  status: "Live" | "Indikatif";
  title: string;
  description: string;
  sources: string[];
  image: string;
};

// Pratinjau berupa screenshot statis (public/monitoring/thumbs/) agar hub tetap ringan;
// perbarui gambarnya bila tampilan tool berubah.
const monitoringTools: MonitoringTool[] = [
  {
    href: "/monitoring/smart-patrol",
    label: "Peta Patroli",
    status: "Live",
    title: "SMART Patrol",
    description:
      "Peta hasil patroli SMART bersama mitra, lengkap dengan filter, ringkasan effort patroli, dan panel Kelola Data untuk impor laporan.",
    sources: ["Supabase", "Leaflet", "Diperbarui mitra"],
    image: "/monitoring/thumbs/smart-patrol.png",
  },
  {
    href: "/monitoring/peta-mitra-pesisir",
    label: "Peta Wilayah Kelola",
    status: "Indikatif",
    title: "Peta Mitra Pesisir ORCA Program 2027–2029",
    description:
      "Zona tangkap tradisional (Jalur I), batas desa, dan mangrove di lokasi KUL, YCMM, Bantaya, JAPESDA, BICARA, dan Mitra Bentala, dengan profil dan strategi Model Inti tiap mitra.",
    sources: ["BIG", "Global Mangrove Watch", "6 mitra"],
    image: "/monitoring/thumbs/peta-mitra-pesisir.png",
  },
  {
    href: "/monitoring/mitra-mangrove-kaltara",
    label: "Peta Wilayah Kelola",
    status: "Indikatif",
    title: "Mitra Mangrove Kaltara Program Weaverly",
    description:
      "Luas desa dan luas mangrove dari MVI 2025 di 18 desa Nunukan dan Tana Tidung, dibedakan antara mitra Pionir dan Green of Borneo.",
    sources: ["BIG", "MVI 2025", "2 mitra"],
    image: "/monitoring/thumbs/mitra-mangrove-kaltara.png",
  },
  {
    href: "/monitoring/data-source-mel",
    label: "Dashboard",
    status: "Live",
    title: "Data Source MEL Partnership",
    description:
      "Peta interaktif Nusantara (Genially) dan dashboard kinerja kemitraan dari data MEL di Google Sheets.",
    sources: ["Google Sheets", "Looker Studio", "Genially"],
    image: "/monitoring/thumbs/data-source-mel.png",
  },
];

export default function MonitoringPage() {
  return (
    <main className="min-h-screen bg-[#F7F0EC] text-base text-black">
      <TopNav />

      <PageHeader
        title="Monitoring & Data Lapangan"
        aside="Dikumpulkan bersama mitra dan masyarakat"
      />

      <ul className="mx-auto grid max-w-7xl gap-4 px-4 py-6 sm:px-6 md:grid-cols-2 lg:px-8 lg:py-8 xl:grid-cols-4">
        {monitoringTools.map((tool) => (
          <li key={tool.href}>
            <MediaCard
              href={tool.href}
              image={tool.image}
              title={tool.title}
              description={tool.description}
              meta={[
                `${tool.label}, ${
                  tool.status === "Live" ? "data live" : "data indikatif"
                }`,
                tool.sources.join(", "),
              ]}
            />
          </li>
        ))}
      </ul>
    </main>
  );
}
