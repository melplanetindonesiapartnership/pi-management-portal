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
    title: "Ilomata Forest Loss Impact",
    category: "Impact Assessment",
    description:
      "Kajian dampak pendampingan terhadap tutupan hutan di Desa Ilomata.",
    htmlPath: "/learning-reports/ilomata-forest-loss-impact.html",
  },

  {
    slug: "mentawai-community-forest",
    title: "Mentawai Community Forest",
    category: "Impact Assessment",
    description:
      "Kajian mengenai hutan komunitas dan tenurial masyarakat Mentawai.",
    htmlPath: "/learning-reports/mentawai-community-forest.html",
  },

  {
    slug: "pi-mel-smart-patrol-2026",
    title: "Publikasi Hasil Pelatihan MEL dan SMART Patrol Mitra YPI 2026",
    category: "Learning Publication",
    description:
      "Publikasi hasil pelatihan MEL dan SMART Patrol Mitra YPI 2026 dalam format web portrait.",
    htmlPath: "/learning-reports/pi-mel-smart-patrol-2026.html",
  },

  {
    slug: "btor-pship009",
    title:
      "BTOR PSHIP009: Logframe, Protokol Komunikasi, dan RTL YPI bersama Yayasan Pionir dan Green of Borneo",
    category: "Activity Report",
    description:
      "Laporan kegiatan penyusunan logframe, protokol komunikasi, dan rencana tindak lanjut Hibah Waverly Street Foundation di Tarakan, 4–5 November 2026.",
    htmlPath: "/learning-reports/btor-pship009.html",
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
