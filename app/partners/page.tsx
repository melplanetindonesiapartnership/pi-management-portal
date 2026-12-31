import TopNav from "@/app/components/TopNav";
import { Icon, focusRing } from "@/app/components/ui";

type Partner = {
  name: string;
  domain: string;
  url: string;
  initials: string;
  // Kosong bila situs mitra tidak punya ikon yang layak tampil; inisial dipakai sebagai gantinya.
  thumbnail?: string;
};

const partners: Partner[] = [
  {
    name: "Akar Global Inisiatif",
    domain: "akar.or.id",
    url: "https://akar.or.id/",
    initials: "AGI",
    thumbnail:
      "https://www.google.com/s2/favicons?domain=akar.or.id&sz=256",
  },
  {
    name: "Fala Lamo",
    domain: "falalamo.org",
    url: "https://www.falalamo.org/",
    initials: "FL",
    thumbnail:
      "https://www.google.com/s2/favicons?domain=falalamo.org&sz=256",
  },
  {
    name: "Perkumpulan Japesda",
    domain: "japesda.or.id",
    url: "https://japesda.or.id/",
    initials: "JPD",
  },
  {
    name: "Yayasan Pionir Bulungan",
    domain: "pionir.or.id",
    url: "https://pionir.or.id/",
    initials: "YPB",
  },
  {
    name: "Tananua Flores",
    domain: "tananua.org",
    url: "https://www.tananua.org/",
    initials: "TF",
    thumbnail:
      "https://www.google.com/s2/favicons?domain=tananua.org&sz=256",
  },
  {
    name: "Perkumpulan Konservasi Kakatua Indonesia",
    domain: "konservasi-kakatua-indonesia.org",
    url: "https://konservasi-kakatua-indonesia.org/en/",
    initials: "KKI",
  },
  {
    name: "Toli Toli Labengki Giant Clam Conservation",
    domain: "tlgconservation.org",
    url: "https://tlgconservation.org/",
    initials: "TLGC",
    thumbnail:
      "https://www.google.com/s2/favicons?domain=tlgconservation.org&sz=256",
  },
  {
    name: "Yayasan Citra Mandiri Mentawai",
    domain: "ycmmentawai.org",
    url: "https://www.ycmmentawai.org/",
    initials: "YCMM",
    thumbnail:
      "https://www.google.com/s2/favicons?domain=ycmmentawai.org&sz=256",
  },
  {
    name: "Yayasan Juang Laut Lestari",
    domain: "yayasanjuanglautlestari.org",
    url: "https://www.yayasanjuanglautlestari.org/",
    initials: "JARI",
    thumbnail:
      "https://www.google.com/s2/favicons?domain=yayasanjuanglautlestari.org&sz=256",
  },
];

export default function PartnersPage() {
  return (
    <main className="min-h-screen bg-[#F7F0EC] text-base text-black">
      <TopNav />

      <header className="pi-pattern-band bg-[#004B5C] text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 sm:px-6 md:flex-row md:items-end md:justify-between lg:px-8">
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
            Partners
          </h1>
          <p className="text-sm text-white/80">
            {partners.length} partner websites
          </p>
        </div>
      </header>

      <ul className="mx-auto grid max-w-7xl gap-3 px-4 py-6 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-8 lg:py-8">
        {partners.map((partner) => (
          <li key={partner.url}>
            <a
              href={partner.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`group flex h-full items-center gap-4 rounded-lg border border-[#004B5C]/15 bg-white p-4 transition-colors hover:border-[#004B5C]/50 ${focusRing}`}
            >
              <span
                aria-hidden="true"
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md bg-[#F7F0EC] text-sm font-semibold text-[#004B5C]"
              >
                {partner.thumbnail ? (
                  <img
                    src={partner.thumbnail}
                    alt=""
                    className="h-8 w-8 object-contain"
                    loading="lazy"
                  />
                ) : (
                  partner.initials
                )}
              </span>

              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-[#004B5C]">
                  {partner.name}
                </span>
                <span className="mt-0.5 block text-sm text-black/65 [overflow-wrap:anywhere]">
                  {partner.domain}
                </span>
                <span className="sr-only">Opens in a new tab</span>
              </span>

              <Icon
                name="external"
                className="text-black/60 group-hover:text-[#004B5C]"
              />
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
