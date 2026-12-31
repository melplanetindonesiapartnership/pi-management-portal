import type { Metadata } from "next";
import TopNav from "../../components/TopNav";
import { Icon, PageHeader, quietButton } from "../../components/ui";

export const metadata: Metadata = {
  title: "Data Source MEL Partnership · Planet Indonesia",
};

const GENIALLY_MAP_URL =
  "https://view.genially.com/69f85fe34b8eb0dd105e7306";

const LOOKER_STUDIO_URL =
  "https://datastudio.google.com/embed/reporting/cf086185-934e-411a-813c-ac00bf247df0/page/p_xtpijavw2d";

export default function DataSourceMelPage() {
  return (
    <main className="min-h-screen bg-[#F7F0EC] text-base text-black">
      <TopNav />

      <PageHeader
        title="Data Source MEL Partnership"
        back={{ href: "/monitoring", label: "Monitoring" }}
      />

      <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <section>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-[#004B5C]">
              Across the Indonesian Archipelago
            </h2>
            <a
              href={GENIALLY_MAP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={quietButton}
            >
              Open original
              <Icon name="external" />
            </a>
          </div>
          <iframe
            src={GENIALLY_MAP_URL}
            title="Across the Indonesian Archipelago"
            className="block h-[850px] w-full rounded-lg border border-[#004B5C]/15 bg-white"
            allowFullScreen
            loading="eager"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </section>

        <section>
          <div className="mb-3">
            <h2 className="text-xl font-semibold text-[#004B5C]">
              Partner Data Dashboard
            </h2>
            <p className="mt-1 text-sm text-black/65">
              Datasets maintained by MEL and partners in Google Drive,
              structured in Google Sheets, and shown in Looker Studio.
            </p>
          </div>
          <iframe
            src={LOOKER_STUDIO_URL}
            title="Partner Data Dashboard"
            className="block h-[900px] w-full rounded-lg border border-[#004B5C]/15 bg-white"
            allowFullScreen
            loading="eager"
          />
        </section>
      </div>
    </main>
  );
}
