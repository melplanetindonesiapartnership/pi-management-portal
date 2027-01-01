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
    slug: "btor-2025-pship001",
    title:
      "Siapa yang Berhak Menentukan Cara Masyarakat Adat Diakui? Catatan dari Bengkulu",
    category: "Activity Report",
    description:
      "BTOR PSHIP001 (2025): Konferensi Internasional Masyarakat Hukum Adat bersama AKAR Global Inisiatif, Bengkulu, 20–24 Januari 2025.",
    htmlPath: "/learning-reports/btor-2025-pship001.html",
  },

  {
    slug: "btor-2025-pship002",
    title:
      "Apa yang Sedang Ditumbuhkan Warga Ilomata di Tepi Taman Nasional?",
    category: "Activity Report",
    description:
      "BTOR PSHIP002 (2025): Kunjungan belajar ke Japesda dan PUMK Ilomata, Gorontalo, 14–18 Februari 2025.",
    htmlPath: "/learning-reports/btor-2025-pship002.html",
  },

  {
    slug: "btor-2025-pship007",
    title:
      "Pesawat Batal, Perjalanan Berlanjut: Apa yang Menunggu di Kebun Pala Bicoli?",
    category: "Activity Report",
    description:
      "BTOR PSHIP007 (2025): Kunjungan ke Yayasan Fala Lamo, Halmahera Timur, Maluku Utara, 13–17 Mei 2025.",
    htmlPath: "/learning-reports/btor-2025-pship007.html",
  },

  {
    slug: "btor-2025-pship008",
    title:
      "Setelah Laporan Selesai, Siapa yang Masih Memakai Datanya?",
    category: "Activity Report",
    description:
      "BTOR PSHIP008 (2025): Pertukaran pembelajaran MEL bersama Yayasan HAkA dan FKL, Pontianak, 15–16 Mei 2025.",
    htmlPath: "/learning-reports/btor-2025-pship008.html",
  },

  {
    slug: "btor-2025-pship009",
    title:
      "Dua Kemitraan, Satu Pertanyaan: Apa Arti Dampak bagi Warga?",
    category: "Activity Report",
    description:
      "BTOR PSHIP009 (2025): Refleksi kemitraan dan penyelarasan MEL bersama AKAR di Bengkulu dan JARI di Mataram, 17–21 Juli 2025.",
    htmlPath: "/learning-reports/btor-2025-pship009.html",
  },

  {
    slug: "btor-2025-pship010",
    title:
      "Tujuh Orang dari Bengkulu, Tiga Hari di Pontianak: Bagaimana Mengukur Perubahan Bersama?",
    category: "Activity Report",
    description:
      "BTOR PSHIP010 (2025): Pertukaran pembelajaran MEL AKAR Global Inisiatif ke YPI, Pontianak, 23–25 Juli 2025.",
    htmlPath: "/learning-reports/btor-2025-pship010.html",
  },

  {
    slug: "btor-2025-pship011",
    title:
      "Di Mana Sebuah Kemitraan Sebaiknya Dimulai? Jawabannya Ada di KM 38",
    category: "Activity Report",
    description:
      "BTOR PSHIP011 (2025): Kunjungan kemitraan ke Himba Raya Indonesia (HIRAI), Palangka Raya, Kalimantan Tengah, 29–30 Juli 2025.",
    htmlPath: "/learning-reports/btor-2025-pship011.html",
  },

  {
    slug: "btor-2025-pship012",
    title:
      "44 Marga Mendirikan Perusahaan Sendiri: Apa yang Bisa Dipelajari dari Namblong?",
    category: "Activity Report",
    description:
      "BTOR PSHIP012 (2025): Kunjungan belajar ke BUMMA Yombe Namblong Gua, Kabupaten Jayapura, Papua, 29 Agustus–1 September 2025.",
    htmlPath: "/learning-reports/btor-2025-pship012.html",
  },

  {
    slug: "btor-2025-pship013",
    title:
      "14 Desa, Satu Cara Mencatat: Tiga Hari Menyiapkan Patroli di Ende",
    category: "Activity Report",
    description:
      "BTOR PSHIP013 (2025): ToT SMART Patrol bersama Yayasan Tananua Flores, Ende, Nusa Tenggara Timur, 5–7 November 2025.",
    htmlPath: "/learning-reports/btor-2025-pship013.html",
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
