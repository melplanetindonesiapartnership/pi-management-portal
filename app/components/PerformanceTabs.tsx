import Link from "next/link";

const TABS = [
  { href: "/performance/value-for-money", label: "Value for Money" },
  { href: "/performance/performa-mitra", label: "Performa Mitra" },
];

export default function PerformanceTabs({ active }: { active: string }) {
  return (
    <nav
      aria-label="Performance"
      className="flex justify-center gap-2 border-b border-[#004B5C]/10 bg-white px-6 py-2"
    >
      {TABS.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          aria-current={tab.href === active ? "page" : undefined}
          className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
            tab.href === active
              ? "bg-[#004B5C] text-white"
              : "text-[#004B5C]/70 hover:bg-[#F7F0EC] hover:text-[#004B5C]"
          }`}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
