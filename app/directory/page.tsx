"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import TopNav from "../components/TopNav";
import {
  Chevron,
  EmptyState,
  FilterSelect,
  Icon,
  ListSkeleton,
  Metric,
  asOption,
  focusRing,
  listStyle,
} from "../components/ui";

type DirectoryItem = {
  document_id: string;
  partner: string;
  grant_type: string;
  funder: string;
  document_type: string;
  reporting_period: string;
  year: string | number;
  description: string;
  file_url: string;
};

const PARTNER_ORDER = [
  "AKAR",
  "Tananua",
  "Japesda",
  "JARI",
  "TLGC",
  "KKI",
  "Bantaya",
  "Pionir",
  "Fala Lamo",
  "YCMM",
  "GoB",
  "KUL",
  "BENTALA",
];

function isReport(item: DirectoryItem) {
  return item.document_type
    ?.toLowerCase()
    .includes("report");
}

function isProposal(item: DirectoryItem) {
  return item.document_type
    ?.toLowerCase()
    .includes("proposal");
}

function isLogframe(item: DirectoryItem) {
  return item.document_type
    ?.toLowerCase()
    .includes("logframe");
}

function formatYear(year: string | number) {
  if (
    year === "" ||
    year === null ||
    year === undefined
  ) {
    return "";
  }

  return String(year);
}

function getPreviewUrl(url: string) {
  if (!url) return "";

  // Google Docs
  const googleDocMatch = url.match(
    /docs\.google\.com\/document\/d\/([^/]+)/
  );

  if (googleDocMatch) {
    return `https://docs.google.com/document/d/${googleDocMatch[1]}/preview`;
  }

  // Google Sheets
  const googleSheetMatch = url.match(
    /docs\.google\.com\/spreadsheets\/d\/([^/]+)/
  );

  if (googleSheetMatch) {
    return `https://docs.google.com/spreadsheets/d/${googleSheetMatch[1]}/preview`;
  }

  // Google Drive file
  const googleDriveFileMatch = url.match(
    /drive\.google\.com\/file\/d\/([^/]+)/
  );

  if (googleDriveFileMatch) {
    return `https://drive.google.com/file/d/${googleDriveFileMatch[1]}/preview`;
  }

  // Looker Studio
  if (
    url.includes("datastudio.google.com") ||
    url.includes("lookerstudio.google.com")
  ) {
    return url;
  }

  return "";
}

export default function DirectoryPage() {
  const [items, setItems] = useState<DirectoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [partnerFilter, setPartnerFilter] =
    useState("All");
  const [funderFilter, setFunderFilter] =
    useState("All");
  const [yearFilter, setYearFilter] =
    useState("All");

  const [expandedPartner, setExpandedPartner] =
    useState<string | null>(null);

  const [previewItem, setPreviewItem] =
    useState<DirectoryItem | null>(null);

  // ----------------------------------------
  // LOAD DATA
  // ----------------------------------------

  useEffect(() => {
    async function loadDirectory() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "/api/directory",
          {
            cache: "no-store",
          }
        );

        const result = await response.json();

        if (!response.ok || !result.ok) {
          throw new Error(
            result?.error ||
              "Unable to load the Directory."
          );
        }

        setItems(
          Array.isArray(result.data)
            ? result.data
            : []
        );
      } catch (err) {
        console.error(err);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load the Directory."
        );
      } finally {
        setLoading(false);
      }
    }

    loadDirectory();
  }, []);

  // ----------------------------------------
  // FILTER OPTIONS
  // ----------------------------------------

  const partners = useMemo(() => {
    return PARTNER_ORDER.filter((partner) =>
      items.some(
        (item) => item.partner === partner
      )
    );
  }, [items]);

  const funders = useMemo(() => {
    return Array.from(
      new Set(
        items
          .map((item) =>
            item.funder?.trim()
          )
          .filter(Boolean)
      )
    ).sort((a, b) =>
      a.localeCompare(b)
    );
  }, [items]);

  const years = useMemo(() => {
    return Array.from(
      new Set(
        items
          .map((item) =>
            formatYear(item.year)
          )
          .filter(Boolean)
      )
    ).sort(
      (a, b) => Number(b) - Number(a)
    );
  }, [items]);

  // ----------------------------------------
  // GROUP DATA BY PARTNER
  // ----------------------------------------

  const groupedPartners = useMemo(() => {
    const groups: Record<
      string,
      DirectoryItem[]
    > = {};

    for (const item of items) {
      const partner =
        item.partner || "Other";

      if (!groups[partner]) {
        groups[partner] = [];
      }

      groups[partner].push(item);
    }

    return groups;
  }, [items]);

  // ----------------------------------------
  // FILTERED RESOURCES
  // ----------------------------------------

  const filteredItems = useMemo(() => {
    const query =
      search.trim().toLowerCase();

    return items.filter((item) => {
      const matchesSearch =
        !query ||
        [
          item.partner,
          item.document_id,
          item.document_type,
          item.grant_type,
          item.funder,
          item.reporting_period,
          formatYear(item.year),
          item.description,
        ]
          .join(" ")
          .toLowerCase()
          .includes(query);

      const matchesPartner =
        partnerFilter === "All" ||
        item.partner === partnerFilter;

      const matchesFunder =
        funderFilter === "All" ||
        item.funder === funderFilter;

      const matchesYear =
        yearFilter === "All" ||
        formatYear(item.year) ===
          yearFilter;

      return (
        matchesSearch &&
        matchesPartner &&
        matchesFunder &&
        matchesYear
      );
    });
  }, [
    items,
    search,
    partnerFilter,
    funderFilter,
    yearFilter,
  ]);

  // ----------------------------------------
  // HEADER SUMMARY
  // ----------------------------------------

  const totalPartners = useMemo(() => {
    return Object.keys(groupedPartners).length;
  }, [groupedPartners]);

  const totalProposals = useMemo(() => {
    return items.filter(isProposal).length;
  }, [items]);

  const totalLogframes = useMemo(() => {
    return items.filter(isLogframe).length;
  }, [items]);

  const totalReports = useMemo(() => {
    return items.filter(isReport).length;
  }, [items]);

  // ----------------------------------------
  // FILTER STATE
  // ----------------------------------------

  const hasFilters =
    Boolean(search.trim()) ||
    partnerFilter !== "All" ||
    funderFilter !== "All" ||
    yearFilter !== "All";

  // ----------------------------------------
  // ACTIONS
  // ----------------------------------------

  function togglePartner(partner: string) {
    setExpandedPartner((current) =>
      current === partner
        ? null
        : partner
    );
  }

  function clearFilters() {
    setSearch("");
    setPartnerFilter("All");
    setFunderFilter("All");
    setYearFilter("All");
  }

  const metric = (value: number) => (loading || error ? "—" : String(value));

  // ----------------------------------------
  // RENDER
  // ----------------------------------------

  return (
    <main className="min-h-screen bg-[#F7F0EC] text-base text-black">
      <TopNav />

      <header className="pi-pattern-band bg-[#004B5C] text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 sm:px-6 md:flex-row md:items-end md:justify-between lg:px-8">
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
            Partnership Directory
          </h1>
          <p className="text-sm text-white/80">
            Proposals, logframes, reports, and data for each partner
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-[#004B5C]/15 bg-[#004B5C]/15 lg:grid-cols-4">
          <Metric label="Partners" value={metric(totalPartners)} />
          <Metric label="Proposals" value={metric(totalProposals)} />
          <Metric label="Logframes" value={metric(totalLogframes)} />
          <Metric label="Reports" value={metric(totalReports)} />
        </dl>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <div className="relative min-w-0 flex-1 basis-64">
            <Icon
              name="search"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-black/60"
            />
            <input
              type="search"
              aria-label="Search partners or documents"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search partners or documents…"
              className={`w-full rounded-md border border-[#004B5C]/20 bg-white py-2 pl-10 pr-3 text-base placeholder:text-black/60 sm:text-sm ${focusRing}`}
            />
          </div>
          <FilterSelect
            label="Partner"
            value={partnerFilter}
            onChange={setPartnerFilter}
            options={[
              { value: "All", label: "All partners" },
              ...partners.map(asOption),
            ]}
          />
          <FilterSelect
            label="Funder"
            value={funderFilter}
            onChange={setFunderFilter}
            options={[
              { value: "All", label: "All funders" },
              ...funders.map(asOption),
            ]}
          />
          <FilterSelect
            label="Year"
            value={yearFilter}
            onChange={setYearFilter}
            options={[
              { value: "All", label: "All years" },
              ...years.map(asOption),
            ]}
          />
          {hasFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className={`rounded-md px-2 py-2 text-sm font-medium text-[#730A2D] hover:underline ${focusRing}`}
            >
              Reset filters
            </button>
          ) : null}
        </div>

        <p className="mb-3 mt-4 text-sm text-black/65" aria-live="polite">
          {loading || error
            ? ""
            : hasFilters
            ? count(filteredItems.length, "document")
            : `${count(items.length, "document")} from ${count(totalPartners, "partner")}`}
        </p>

        {loading ? (
          <ListSkeleton />
        ) : error ? (
          <div
            role="alert"
            className="rounded-lg border border-[#730A2D]/30 bg-white p-4"
          >
            <p className="font-medium text-[#730A2D]">
              Unable to load the Directory
            </p>
            <p className="mt-1 text-sm text-black/65">
              {error} Reload the page to try again.
            </p>
          </div>
        ) : hasFilters ? (
          filteredItems.length === 0 ? (
            <EmptyState>No documents match these filters.</EmptyState>
          ) : (
            <ul className={listStyle}>
              {filteredItems.map((item) => (
                <DocumentRow
                  key={item.document_id}
                  item={item}
                  showPartner
                  onPreview={setPreviewItem}
                />
              ))}
            </ul>
          )
        ) : (
          <div className={listStyle}>
            {partners.map((partner) => {
              const documents = groupedPartners[partner];
              const expanded = expandedPartner === partner;
              const partnerFunders = Array.from(
                new Set(documents.map((item) => item.funder).filter(Boolean))
              );

              return (
                <section key={partner}>
                  <h2>
                    <button
                      type="button"
                      aria-expanded={expanded}
                      onClick={() => togglePartner(partner)}
                      className={`group flex w-full items-center gap-4 px-4 py-3 text-left hover:bg-[#F7F0EC]/50 focus-visible:-outline-offset-2 ${focusRing}`}
                    >
                      <span className="grid min-w-0 flex-1 gap-x-6 gap-y-0.5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-center">
                        <span>
                          <span className="block font-semibold text-[#004B5C]">
                            {partner}
                          </span>
                          <span className="block text-sm text-black/65">
                            {partnerFunders.join(", ")}
                          </span>
                        </span>
                        <span className="text-sm text-black/65 md:text-right">
                          <span className="block text-base text-black">
                            {count(documents.length, "document")}
                          </span>
                          {[
                            count(documents.filter(isProposal).length, "proposal"),
                            count(documents.filter(isLogframe).length, "logframe"),
                            count(documents.filter(isReport).length, "report"),
                          ].join(", ")}
                        </span>
                      </span>
                      <Chevron />
                    </button>
                  </h2>

                  {expanded ? (
                    <ul className="divide-y divide-[#004B5C]/10 border-t border-[#004B5C]/10 bg-[#F7F0EC]/50">
                      {documents.map((item) => (
                        <DocumentRow
                          key={item.document_id}
                          item={item}
                          onPreview={setPreviewItem}
                        />
                      ))}
                    </ul>
                  ) : null}
                </section>
              );
            })}
          </div>
        )}
      </div>

      {previewItem ? (
        <PreviewDialog
          item={previewItem}
          onClose={() => setPreviewItem(null)}
        />
      ) : null}
    </main>
  );
}

const primaryButton = `inline-flex shrink-0 items-center gap-1 rounded-md bg-[#004B5C] px-3 py-2 text-sm font-medium text-white hover:bg-[#004B5C]/90 ${focusRing}`;

const quietButton = `inline-flex shrink-0 items-center gap-1 rounded-md border border-[#004B5C]/30 bg-white px-3 py-2 text-sm font-medium text-[#004B5C] hover:border-[#004B5C] ${focusRing}`;

function count(value: number, noun: string) {
  return `${value} ${noun}${value === 1 ? "" : "s"}`;
}

function documentTitle(item: DirectoryItem) {
  const type =
    item.document_type && item.document_type !== "Other"
      ? item.document_type
      : item.description || "Untitled document";

  return [type, item.reporting_period, formatYear(item.year)]
    .filter(Boolean)
    .join(", ");
}

function DocumentRow({
  item,
  showPartner = false,
  onPreview,
}: {
  item: DirectoryItem;
  showPartner?: boolean;
  onPreview: (item: DirectoryItem) => void;
}) {
  const title = documentTitle(item);

  return (
    <li className="flex items-center justify-between gap-4 px-4 py-3">
      <div className="min-w-0 [overflow-wrap:anywhere]">
        <p className="font-medium text-[#004B5C]">{title}</p>
        <p className="mt-0.5 text-sm text-black/65">
          {[
            showPartner ? item.partner : "",
            item.funder,
            item.grant_type,
            item.document_id,
          ]
            .filter(Boolean)
            .join(", ")}
        </p>
      </div>

      {getPreviewUrl(item.file_url) ? (
        <button
          type="button"
          aria-label={`Preview ${item.partner} ${title}`}
          onClick={() => onPreview(item)}
          className={quietButton}
        >
          Preview
        </button>
      ) : item.file_url ? (
        <a
          href={item.file_url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${item.partner} ${title} in a new tab`}
          className={quietButton}
        >
          Open
          <Icon name="external" />
        </a>
      ) : (
        <span className="shrink-0 text-sm text-black/65">No link</span>
      )}
    </li>
  );
}

function PreviewDialog({
  item,
  onClose,
}: {
  item: DirectoryItem;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="preview-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="m-auto h-[92dvh] max-h-none w-[calc(100%-2rem)] max-w-7xl overflow-hidden rounded-lg bg-white text-black backdrop:bg-black/60"
    >
      <div className="flex h-full flex-col">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#004B5C]/15 px-4 py-3">
          <div className="min-w-0 [overflow-wrap:anywhere]">
            <h2
              id="preview-title"
              className="text-lg font-semibold text-[#004B5C]"
            >
              {item.partner}: {documentTitle(item)}
            </h2>
            <p className="text-sm text-black/65">{item.description}</p>
          </div>

          <div className="flex gap-2">
            <a
              href={item.file_url}
              target="_blank"
              rel="noopener noreferrer"
              className={primaryButton}
            >
              Open original
              <Icon name="external" />
            </a>
            <button
              type="button"
              aria-label="Close preview"
              onClick={() => dialogRef.current?.close()}
              className={quietButton}
            >
              <Icon name="close" />
            </button>
          </div>
        </div>

        <iframe
          src={getPreviewUrl(item.file_url)}
          title={item.description || documentTitle(item)}
          className="min-h-0 w-full flex-1 border-0 bg-[#F7F0EC]"
          allowFullScreen
        />
      </div>
    </dialog>
  );
}
