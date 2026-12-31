import TopNav from "@/app/components/TopNav";
import { Icon, PageHeader, quietButton } from "@/app/components/ui";

const TANANUA_URL =
  "https://www.tananua.org/dari-desa-untuk-bumi-spiritualitas-ekologis-dan-gerakan-konservasi-berbasis-komunitas-di-flores-2/";

export default function TananuaPublicationPage() {
  return (
    <main className="min-h-screen bg-[#F7F0EC] text-base text-black">
      <TopNav />

      <PageHeader
        title="Dari Desa untuk Bumi: Spiritualitas Ekologis dan Gerakan Konservasi Berbasis Komunitas di Flores"
        back={{ href: "/publications", label: "Publications" }}
      />

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p>
              Publikasi Tananua Flores mengenai gerakan konservasi berbasis
              komunitas di Flores.
            </p>
            <p className="mt-1 text-sm text-black/65">
              Tananua Flores, 2025. Journal / Article, Community Conservation
            </p>
          </div>
          <a
            href={TANANUA_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={quietButton}
          >
            Open original
            <Icon name="external" />
          </a>
        </div>
        <iframe
          src={TANANUA_URL}
          title="Tananua Flores - Dari Desa untuk Bumi"
          className="block h-[80vh] min-h-[900px] w-full rounded-lg border border-[#004B5C]/15 bg-white"
          loading="eager"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    </main>
  );
}
