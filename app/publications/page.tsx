"use client";

import { useState } from "react";
import TopNav from "@/app/components/TopNav";
import {
  EmptyState,
  FilterSelect,
  Icon,
  MediaCard,
  PageHeader,
  asOption,
  focusRing,
} from "@/app/components/ui";

type PublicationSource = "YPI" | "Partners";

type Publication = {
  id: number;
  title: string;
  source: PublicationSource;
  partner: string;
  year: number;
  category: string;
  topic: string;
  description: string;
  url: string;
  detailUrl?: string;
  image: string;
};

const publications: Publication[] = [
  {
    id: 14,
    title:
      "21 Indikator, Dua Hari, Satu Meja: Seberapa Kuat Bukti di Balik Angka?",
    source: "YPI",
    partner: "",
    year: 2026,
    category: "Activity Report",
    topic: "MEL & SMART Patrol",
    description:
      "BTOR PSHIP008: Penyelarasan Capaian Program dan MoV Logframe Project Darwin Extra bersama AKAR Global Inisiatif, Bengkulu, 4–5 Agustus 2026.",
    url: "/learning/reports/btor-pship008",
    image: "/learning-reports/btor-pship008-cover.jpg",
  },

  {
    id: 13,
    title:
      "Nilai Peserta Naik, Satu Pemahaman Justru Turun: Apa yang Terjadi di Kelas MEL?",
    source: "YPI",
    partner: "",
    year: 2026,
    category: "Activity Report",
    topic: "MEL & SMART Patrol",
    description:
      "BTOR PSHIP007: Pelatihan Membangun Sistem MEL yang Akuntabel dan SMART Patrol bagi 10 mitra YPI, disusun dari BTOR dan draf prosiding, Gadog, Bogor, 27–31 Juli 2026.",
    url: "/learning/reports/btor-pship007",
    image: "/learning-reports/btor-pship007-cover.jpg",
  },

  {
    id: 12,
    title:
      "Tiga Desa di Jalur Gajah Kalimantan: Apa yang Sedang Mereka Siapkan?",
    source: "YPI",
    partner: "",
    year: 2026,
    category: "Activity Report",
    topic: "Forest Conservation",
    description:
      "BTOR PSHIP006: Kunjungan ke Wilayah Kerja Yayasan Pionir, Tulin Onsoi, Nunukan, Kalimantan Utara, 10–16 Juni 2026.",
    url: "/learning/reports/btor-pship006",
    image: "/learning-reports/btor-pship006-cover.jpg",
  },

  {
    id: 11,
    title:
      "Bisakah Gerakan Masyarakat Membesar Tanpa Kehilangan Arah? Catatan dari Oxford",
    source: "YPI",
    partner: "",
    year: 2026,
    category: "Activity Report",
    topic: "Community Conservation",
    description:
      "BTOR PSHIP005: Partisipasi YPI dalam Skoll World Forum 2026, Oxford, Inggris, 21–24 April 2026.",
    url: "/learning/reports/btor-pship005",
    image: "/learning-reports/btor-pship005-cover.jpg",
  },

  {
    id: 10,
    title:
      "Hutan Sudah Diakui, Mengapa Masih Belum Terlindungi?",
    source: "YPI",
    partner: "",
    year: 2026,
    category: "Activity Report",
    topic: "Community Forestry",
    description:
      "BTOR PSHIP003: Pertemuan Tahunan Kemitraan YPI 2026 bersama 11 lembaga mitra, disusun dari BTOR dan notulen, Pontianak, 9–10 Februari 2026.",
    url: "/learning/reports/btor-pship003",
    image: "/learning-reports/btor-pship003-cover.jpg",
  },

  {
    id: 9,
    title:
      "Apa yang Tersisa Ketika Pendamping Pergi? Sembilan Orang Mencari Jawabannya di Dusun Dawar",
    source: "YPI",
    partner: "",
    year: 2026,
    category: "Activity Report",
    topic: "Community Governance",
    description:
      "BTOR PSHIP002: Pertemuan dan Sharing Praktik Baik YPI bersama Mitra Baru, Pontianak dan Dusun Dawar, Bengkayang, Kalimantan Barat, 3–8 Februari 2026.",
    url: "/learning/reports/btor-pship002",
    image: "/learning-reports/btor-pship002-cover.jpg",
  },

  {
    id: 8,
    title:
      "Empat Desa, 600 Hektare: Apa yang Masih Menahan Hak Kelola Hutan di Flores?",
    source: "YPI",
    partner: "",
    year: 2026,
    category: "Activity Report",
    topic: "Community Forestry",
    description:
      "BTOR PSHIP012: Penyelarasan Capaian Program dan MoV Logframe Project Trafigura bersama Yayasan Tananua Flores, Ende, Nusa Tenggara Timur, 9–11 Desember 2026.",
    url: "/learning/reports/btor-pship012-tananua",
    image: "/learning-reports/btor-pship012-tananua-cover.jpg",
  },

  {
    id: 7,
    title:
      "144 Patroli, 2.162 Kilometer: Mengapa Bagan Masih Kembali ke Laut Labengki?",
    source: "YPI",
    partner: "",
    year: 2026,
    category: "Activity Report",
    topic: "MEL & SMART Patrol",
    description:
      "BTOR PSHIP011: Refleksi Capaian dan Penyusunan Rencana Program Lanjutan bersama Toli-Toli Labengki Giant Clam Conservation (TLGC), Konawe, Sulawesi Tenggara, 2–7 Desember 2026.",
    url: "/learning/reports/btor-pship011-tlgc",
    image: "/learning-reports/btor-pship011-tlgc-cover.jpg",
  },

  {
    id: 6,
    title:
      "Dari 93 Menjadi 290 Anggota: Apa yang Dipelajari Huaulu dan Dayak Agabag di Kenyabur?",
    source: "YPI",
    partner: "",
    year: 2026,
    category: "Activity Report",
    topic: "Community Governance",
    description:
      "BTOR PSHIP012: Kunjungan Pembelajaran Antar-Masyarakat dari wilayah kerja Yayasan Pionir dan Konservasi Kakatua Indonesia (KKI) ke Desa Kenyabur, Ketapang, 21–28 November 2026.",
    url: "/learning/reports/btor-pship012",
    image: "/learning-reports/btor-pship012-cover.jpg",
  },

  {
    id: 5,
    title:
      "Sebelum Turun ke Desa: Tiga Lembaga Menyatukan Rencana untuk Mangrove Kalimantan Utara",
    source: "YPI",
    partner: "",
    year: 2026,
    category: "Activity Report",
    topic: "Mangrove",
    description:
      "BTOR PSHIP009: Logframe, Protokol Komunikasi, dan RTL bersama Yayasan Pionir dan Green of Borneo. Hibah Waverly Street Foundation, Tarakan, 4–5 November 2026.",
    url: "/learning/reports/btor-pship009",
    image: "/learning-reports/btor-pship009-cover.jpg",
  },

  {
    id: 1,
    title:
      "Sepuluh Mitra, Sepuluh Cara Mengelola Data: Apa yang Berubah dalam Lima Hari?",
    source: "YPI",
    partner: "",
    year: 2026,
    category: "Learning Publication",
    topic: "MEL & SMART Patrol",
    description:
      "Publikasi Hasil Pelatihan MEL dan SMART Patrol Mitra YPI 2026. Monitoring, Evaluation and Learning (MEL) dan SMART Patrol bersama 10 mitra di Bogor, 27–31 Juli 2026.",
    url:
      "/learning/reports/pi-mel-smart-patrol-2026",
    image:
      "/learning-reports/pi-mel-smart-patrol-2026-cover.jpg",
  },

  {
    id: 2,
    title:
      "26 Warga, 211 Kilometer Patroli: Apa yang Berubah di Hutan Ilomata?",
    source: "YPI",
    partner: "",
    year: 2026,
    category: "Impact Assessment",
    topic: "Forest Conservation",
    description:
      "Ilomata Forest Loss Impact. Kajian dampak pendampingan JAPESDA terhadap tutupan hutan di Desa Ilomata, Gorontalo, 2018–2025.",
    url:
      "/learning/reports/ilomata-forest-loss-impact",
    image:
      "/learning-reports/ilomata-cover.jpg",
  },

  {
    id: 3,
    title:
      "14 Banding 1: Apa yang Terjadi pada Hutan Mentawai di Tangan Masyarakat?",
    source: "YPI",
    partner: "",
    year: 2026,
    category: "Impact Assessment",
    topic: "Community Forestry",
    description:
      "Mentawai Community Forest. Perusahaan memegang 14 hektare untuk setiap 1 hektare yang dipegang masyarakat. Kajian hutan komunitas dan tenurial di Mentawai.",
    url:
      "/learning/reports/mentawai-community-forest",
    image:
      "/learning-reports/mentawai-cover.png",
  },

  {
    id: 4,
    title:
      "Dari Desa untuk Bumi: Spiritualitas Ekologis dan Gerakan Konservasi Berbasis Komunitas di Flores",
    source: "Partners",
    partner: "Tananua Flores",
    year: 2025,
    category: "Journal / Article",
    topic: "Community Conservation",
    description:
      "Publikasi Tananua Flores mengenai gerakan konservasi berbasis komunitas di Flores.",
    url:
      "https://www.tananua.org/dari-desa-untuk-bumi-spiritualitas-ekologis-dan-gerakan-konservasi-berbasis-komunitas-di-flores-2/",
    detailUrl:
      "/publications/tananua-desa-untuk-bumi",
    image:
      "/learning-reports/tananua-desa-untuk-bumi.jpg",
  },
];

function publisher(publication: Publication) {
  return publication.source === "YPI" ? "YPI" : publication.partner;
}

// Pilihan filter diambil dari data, jadi tidak ada pilihan yang hasilnya kosong.
function optionsFrom(
  allLabel: string,
  value: (publication: Publication) => string
) {
  return [
    { value: "All", label: allLabel },
    ...Array.from(new Set(publications.map(value))).sort().map(asOption),
  ];
}

const publisherOptions = optionsFrom("All publishers", publisher);
const categoryOptions = optionsFrom("All categories", (item) => item.category);
const topicOptions = optionsFrom("All topics", (item) => item.topic);
const [allYears, ...years] = optionsFrom("All years", (item) =>
  String(item.year)
);
const yearOptions = [allYears, ...years.reverse()];

const noFilters = {
  publisher: "All",
  category: "All",
  topic: "All",
  year: "All",
  search: "",
};

export default function PublicationsPage() {
  const [filters, setFilters] = useState(noFilters);

  const setFilter = (name: keyof typeof noFilters) => (value: string) =>
    setFilters((current) => ({ ...current, [name]: value }));

  const query = filters.search.trim().toLowerCase();
  const matches = (filter: string, value: string) =>
    filter === "All" || filter === value;

  const results = publications.filter(
    (item) =>
      matches(filters.publisher, publisher(item)) &&
      matches(filters.category, item.category) &&
      matches(filters.topic, item.topic) &&
      matches(filters.year, String(item.year)) &&
      [item.title, item.description, item.topic, publisher(item)]
        .join(" ")
        .toLowerCase()
        .includes(query)
  );

  const hasFilters =
    query !== "" ||
    [filters.publisher, filters.category, filters.topic, filters.year].some(
      (value) => value !== "All"
    );

  return (
    <main className="min-h-screen bg-[#F7F0EC] text-base text-black">
      <TopNav />

      <PageHeader
        title="Publications"
        aside="Knowledge from YPI and our partners"
      />

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-0 flex-1 basis-64">
            <Icon
              name="search"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-black/60"
            />
            <input
              type="search"
              aria-label="Search publications"
              value={filters.search}
              onChange={(event) => setFilter("search")(event.target.value)}
              placeholder="Search publications…"
              className={`w-full rounded-md border border-[#004B5C]/20 bg-white py-2 pl-10 pr-3 text-base placeholder:text-black/60 sm:text-sm ${focusRing}`}
            />
          </div>
          <FilterSelect
            label="Publisher"
            value={filters.publisher}
            onChange={setFilter("publisher")}
            options={publisherOptions}
          />
          <FilterSelect
            label="Category"
            value={filters.category}
            onChange={setFilter("category")}
            options={categoryOptions}
          />
          <FilterSelect
            label="Topic"
            value={filters.topic}
            onChange={setFilter("topic")}
            options={topicOptions}
          />
          <FilterSelect
            label="Year"
            value={filters.year}
            onChange={setFilter("year")}
            options={yearOptions}
          />
          {hasFilters ? (
            <button
              type="button"
              onClick={() => setFilters(noFilters)}
              className={`rounded-md px-2 py-2 text-sm font-medium text-[#730A2D] hover:underline ${focusRing}`}
            >
              Reset filters
            </button>
          ) : null}
        </div>

        <p className="mb-3 mt-4 text-sm text-black/65" aria-live="polite">
          {results.length === 1
            ? "1 publication"
            : `${results.length} publications`}
        </p>

        {results.length === 0 ? (
          <EmptyState>No publications match these filters.</EmptyState>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {results.map((item) => (
              <li key={item.id}>
                <MediaCard
                  href={item.detailUrl ?? item.url}
                  image={item.image}
                  title={item.title}
                  description={item.description}
                  meta={[
                    `${publisher(item)}, ${item.year}`,
                    `${item.category}, ${item.topic}`,
                  ]}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
