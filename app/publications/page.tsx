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
    id: 5,
    title:
      "BTOR PSHIP009: Logframe, Protokol Komunikasi, dan RTL bersama Yayasan Pionir dan Green of Borneo",
    source: "YPI",
    partner: "",
    year: 2026,
    category: "Activity Report",
    topic: "Mangrove",
    description:
      "Laporan kegiatan penyusunan logframe, protokol komunikasi, dan rencana tindak lanjut Tahun 1 Hibah Waverly Street Foundation di Tarakan, Kalimantan Utara, 4–5 November 2026.",
    url: "/learning/reports/btor-pship009",
    image: "/learning-reports/btor-pship009-cover.jpg",
  },

  {
    id: 1,
    title:
      "Publikasi Hasil Pelatihan MEL dan SMART Patrol Mitra YPI 2026",
    source: "YPI",
    partner: "",
    year: 2026,
    category: "Learning Publication",
    topic: "MEL & SMART Patrol",
    description:
      "Publikasi hasil pelatihan Monitoring, Evaluation and Learning (MEL) dan SMART Patrol bersama mitra YPI tahun 2026.",
    url:
      "/learning/reports/pi-mel-smart-patrol-2026",
    image:
      "/learning-reports/pi-mel-smart-patrol-2026-cover.jpg",
  },

  {
    id: 2,
    title: "Ilomata Forest Loss Impact",
    source: "YPI",
    partner: "",
    year: 2026,
    category: "Impact Assessment",
    topic: "Forest Conservation",
    description:
      "Publication documenting forest loss and conservation-related findings from the Ilomata assessment.",
    url:
      "/learning/reports/ilomata-forest-loss-impact",
    image:
      "/learning-reports/ilomata-cover.jpg",
  },

  {
    id: 3,
    title: "Mentawai Community Forest",
    source: "YPI",
    partner: "",
    year: 2026,
    category: "Impact Assessment",
    topic: "Community Forestry",
    description:
      "Knowledge publication on community forest management and related learning in Mentawai.",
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
