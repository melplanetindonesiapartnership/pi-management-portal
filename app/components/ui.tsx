import Link from "next/link";
import type { ReactNode } from "react";

export const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#004B5C]";

export const listStyle =
  "divide-y divide-[#004B5C]/10 overflow-hidden rounded-lg border border-[#004B5C]/15 bg-white";

export const primaryButton = `inline-flex shrink-0 items-center gap-1 rounded-md bg-[#004B5C] px-3 py-2 text-sm font-medium text-white hover:bg-[#004B5C]/90 ${focusRing}`;

export const quietButton = `inline-flex shrink-0 items-center gap-1 rounded-md border border-[#004B5C]/30 bg-white px-3 py-2 text-sm font-medium text-[#004B5C] hover:border-[#004B5C] ${focusRing}`;

export function asOption(value: string) {
  return { value, label: value };
}

export function PageHeader({
  title,
  aside,
  back,
}: {
  title: string;
  aside?: string;
  back?: { href: string; label: string };
}) {
  return (
    <header className="pi-pattern-band bg-[#004B5C] text-white">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {back ? (
          <Link
            href={back.href}
            className="mb-2 inline-block text-sm text-white/80 underline-offset-4 hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            ← {back.label}
          </Link>
        ) : null}
        <div className="flex flex-col gap-x-8 gap-y-2 md:flex-row md:items-end md:justify-between">
          <h1 className="text-2xl font-semibold tracking-tight text-balance md:text-3xl">
            {title}
          </h1>
          {aside ? (
            <p className="text-sm text-white/80 md:shrink-0">{aside}</p>
          ) : null}
        </div>
      </div>
    </header>
  );
}

export function MediaCard({
  href,
  image,
  title,
  description,
  meta,
}: {
  href: string;
  image: string;
  title: string;
  description: string;
  meta: string[];
}) {
  return (
    <Link
      href={href}
      className={`group flex h-full flex-col overflow-hidden rounded-lg border border-[#004B5C]/15 bg-white transition-colors hover:border-[#004B5C]/50 ${focusRing}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- berkas di balik login, diminta langsung oleh browser */}
      <img
        src={image}
        alt=""
        loading="lazy"
        className="aspect-video w-full border-b border-[#004B5C]/15 object-cover object-top"
      />
      <span className="flex flex-1 flex-col p-4">
        <span className="text-lg font-semibold leading-6 text-[#004B5C] group-hover:underline">
          {title}
        </span>
        <span className="mt-2 block text-base text-black/75">{description}</span>
        <span className="mt-auto block pt-3 text-sm text-black/65">
          {meta.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </span>
      </span>
    </Link>
  );
}

export function Metric({
  label,
  value,
  detail,
  alert = false,
}: {
  label: string;
  value: string;
  detail?: string;
  alert?: boolean;
}) {
  return (
    <div className="bg-white px-4 py-4">
      <dt className="text-sm text-black/65">{label}</dt>
      <dd>
        <span
          className={`mt-1 block text-3xl font-semibold tabular-nums ${
            alert ? "text-[#730A2D]" : "text-[#004B5C]"
          }`}
        >
          {value}
        </span>
        {detail ? (
          <span className="mt-1 block text-sm text-black/65">{detail}</span>
        ) : null}
      </dd>
    </div>
  );
}

export function FilterSelect({
  label,
  value,
  onChange,
  options,
  disabled = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  disabled?: boolean;
}) {
  return (
    <select
      aria-label={label}
      value={value}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value)}
      className={`max-w-full rounded-md border border-[#004B5C]/20 bg-white px-3 py-2 text-base text-[#004B5C] disabled:opacity-50 sm:text-sm ${focusRing}`}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-lg border border-[#004B5C]/15 bg-white p-4 text-base text-black/65">
      {children}
    </p>
  );
}

export function ListSkeleton() {
  return (
    <div className={listStyle} role="status">
      <span className="sr-only">Loading…</span>
      {[0, 1, 2].map((row) => (
        <div key={row} className="px-4 py-4 motion-safe:animate-pulse">
          <div className="h-4 w-2/3 rounded bg-[#004B5C]/10" />
          <div className="mt-2 h-3 w-1/3 rounded bg-[#004B5C]/10" />
        </div>
      ))}
    </div>
  );
}

// Satu gaya garis untuk semua ikon. Selalu mendampingi teks, jadi disembunyikan dari pembaca layar.
const iconPaths = {
  overdue: "M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  "due-soon": "M8 3v4M16 3v4M4 10h16M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z",
  unassigned: "M14 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM3 20a7 7 0 0 1 14 0M18 9h4",
  "critical-no-progress": "M12 9v4M12 16.5v.01M10.3 4.4 2.9 17.5A2 2 0 0 0 4.6 20.5h14.8a2 2 0 0 0 1.7-3L13.7 4.4a2 2 0 0 0-3.4 0Z",
  search: "m20 20-4-4M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z",
  chevron: "m6 9 6 6 6-6",
  external: "M7 17 17 7M9 7h8v8",
  close: "M6 6l12 12M18 6 6 18",
};

export function Icon({
  name,
  className = "",
}: {
  name: keyof typeof iconPaths;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`h-5 w-5 shrink-0 ${className}`}
    >
      <path d={iconPaths[name]} />
    </svg>
  );
}

export function Chevron() {
  return (
    <Icon
      name="chevron"
      className="text-black/60 transition-transform group-open:rotate-180 group-aria-expanded:rotate-180"
    />
  );
}
