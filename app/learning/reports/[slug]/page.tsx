"use client";

import { useParams } from "next/navigation";
import TopNav from "@/app/components/TopNav";
import { EmptyState, PageHeader } from "@/app/components/ui";

type ReportConfig = {
  slug: string;
  title: string;
  category: string;
  description: string;
  htmlPath: string;
};

const reports: ReportConfig[] = [
  {
    slug: "ilomata-forest-loss-impact",
    title:
      "26 Warga, 211 Kilometer Patroli: Apa yang Berubah di Hutan Ilomata?",
    category: "Impact Assessment",
    description:
      "Ilomata Forest Loss Impact. Kajian dampak pendampingan JAPESDA terhadap tutupan hutan di Desa Ilomata, Gorontalo, 2018–2025.",
    htmlPath: "/learning-reports/ilomata-forest-loss-impact.html",
  },

  {
    slug: "mentawai-community-forest",
    title:
      "14 Banding 1: Apa yang Terjadi pada Hutan Mentawai di Tangan Masyarakat?",
    category: "Impact Assessment",
    description:
      "Mentawai Community Forest. Perusahaan memegang 14 hektare untuk setiap 1 hektare yang dipegang masyarakat. Kajian hutan komunitas dan tenurial di Mentawai.",
    htmlPath: "/learning-reports/mentawai-community-forest.html",
  },

  {
    slug: "pi-mel-smart-patrol-2026",
    title:
      "Sepuluh Mitra, Sepuluh Cara Mengelola Data: Apa yang Berubah dalam Lima Hari?",
    category: "Learning Publication",
    description:
      "Publikasi Hasil Pelatihan MEL dan SMART Patrol Mitra YPI 2026. Monitoring, Evaluation and Learning (MEL) dan SMART Patrol bersama 10 mitra di Bogor, 27–31 Juli 2026.",
    htmlPath: "/learning-reports/pi-mel-smart-patrol-2026.html",
  },

  {
    slug: "btor-pship009",
    title:
      "Sebelum Turun ke Desa: Tiga Lembaga Menyatukan Rencana untuk Mangrove Kalimantan Utara",
    category: "Activity Report",
    description:
      "BTOR PSHIP009: Logframe, Protokol Komunikasi, dan RTL bersama Yayasan Pionir dan Green of Borneo. Hibah Waverly Street Foundation, Tarakan, 4–5 November 2026.",
    htmlPath: "/learning-reports/btor-pship009.html",
  },

  {
    slug: "btor-pship012",
    title:
      "Dari 93 Menjadi 290 Anggota: Apa yang Dipelajari Huaulu dan Dayak Agabag di Kenyabur?",
    category: "Activity Report",
    description:
      "BTOR PSHIP012: Kunjungan Pembelajaran Antar-Masyarakat dari wilayah kerja Yayasan Pionir dan Konservasi Kakatua Indonesia (KKI) ke Desa Kenyabur, Ketapang, 21–28 November 2026.",
    htmlPath: "/learning-reports/btor-pship012.html",
  },

  {
    slug: "btor-pship008",
    title:
      "21 Indikator, Dua Hari, Satu Meja: Seberapa Kuat Bukti di Balik Angka?",
    category: "Activity Report",
    description:
      "BTOR PSHIP008: Penyelarasan Capaian Program dan MoV Logframe Project Darwin Extra bersama AKAR Global Inisiatif, Bengkulu, 4–5 Agustus 2026.",
    htmlPath: "/learning-reports/btor-pship008.html",
  },

  {
    slug: "btor-pship007",
    title:
      "Nilai Peserta Naik, Satu Pemahaman Justru Turun: Apa yang Terjadi di Kelas MEL?",
    category: "Activity Report",
    description:
      "BTOR PSHIP007: Pelatihan Membangun Sistem MEL yang Akuntabel dan SMART Patrol bagi 10 mitra YPI, disusun dari BTOR dan draf prosiding, Gadog, Bogor, 27–31 Juli 2026.",
    htmlPath: "/learning-reports/btor-pship007.html",
  },

  {
    slug: "btor-pship006",
    title:
      "Tiga Desa di Jalur Gajah Kalimantan: Apa yang Sedang Mereka Siapkan?",
    category: "Activity Report",
    description:
      "BTOR PSHIP006: Kunjungan ke Wilayah Kerja Yayasan Pionir, Tulin Onsoi, Nunukan, Kalimantan Utara, 10–16 Juni 2026.",
    htmlPath: "/learning-reports/btor-pship006.html",
  },

  {
    slug: "btor-pship005",
    title:
      "Bisakah Gerakan Masyarakat Membesar Tanpa Kehilangan Arah? Catatan dari Oxford",
    category: "Activity Report",
    description:
      "BTOR PSHIP005: Partisipasi YPI dalam Skoll World Forum 2026, Oxford, Inggris, 21–24 April 2026.",
    htmlPath: "/learning-reports/btor-pship005.html",
  },

  {
    slug: "btor-pship003",
    title:
      "Hutan Sudah Diakui, Mengapa Masih Belum Terlindungi?",
    category: "Activity Report",
    description:
      "BTOR PSHIP003: Pertemuan Tahunan Kemitraan YPI 2026 bersama 11 lembaga mitra, disusun dari BTOR dan notulen, Pontianak, 9–10 Februari 2026.",
    htmlPath: "/learning-reports/btor-pship003.html",
  },

  {
    slug: "btor-pship002",
    title:
      "Apa yang Tersisa Ketika Pendamping Pergi? Sembilan Orang Mencari Jawabannya di Dusun Dawar",
    category: "Activity Report",
    description:
      "BTOR PSHIP002: Pertemuan dan Sharing Praktik Baik YPI bersama Mitra Baru, Pontianak dan Dusun Dawar, Bengkayang, Kalimantan Barat, 3–8 Februari 2026.",
    htmlPath: "/learning-reports/btor-pship002.html",
  },

  {
    slug: "btor-pship012-tananua",
    title:
      "Empat Desa, 600 Hektare: Apa yang Masih Menahan Hak Kelola Hutan di Flores?",
    category: "Activity Report",
    description:
      "BTOR PSHIP012: Penyelarasan Capaian Program dan MoV Logframe Project Trafigura bersama Yayasan Tananua Flores, Ende, Nusa Tenggara Timur, 9–11 Desember 2026.",
    htmlPath: "/learning-reports/btor-pship012-tananua.html",
  },

  {
    slug: "btor-pship011-tlgc",
    title:
      "144 Patroli, 2.162 Kilometer: Mengapa Bagan Masih Kembali ke Laut Labengki?",
    category: "Activity Report",
    description:
      "BTOR PSHIP011: Refleksi Capaian dan Penyusunan Rencana Program Lanjutan bersama Toli-Toli Labengki Giant Clam Conservation (TLGC), Konawe, Sulawesi Tenggara, 2–7 Desember 2026.",
    htmlPath: "/learning-reports/btor-pship011-tlgc.html",
  },
];

export default function LearningReportPage() {
  const params = useParams();
  const slug = Array.isArray(params?.slug)
    ? params.slug[0]
    : String(params?.slug || "");

  const report = reports.find((item) => item.slug === slug);

  return (
    <main className="min-h-screen bg-[#F7F0EC] text-base text-black">
      <TopNav />

      <PageHeader
        title={report?.title ?? "Report not found"}
        back={{ href: "/publications", label: "Publications" }}
      />

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {report ? (
          <>
            <p>{report.description}</p>
            <p className="mb-4 mt-1 text-sm text-black/65">{report.category}</p>
            <iframe
              src={report.htmlPath}
              title={report.title}
              className="block h-[calc(100vh-230px)] min-h-[800px] w-full rounded-lg border border-[#004B5C]/15 bg-white"
            />
          </>
        ) : (
          <EmptyState>
            No report matches this address. Go back to Publications to find it.
          </EmptyState>
        )}
      </div>
    </main>
  );
}
