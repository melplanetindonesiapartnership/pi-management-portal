"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { EVENT_OPERATIONS_URL } from "../lib/links";

type Section =
  | "sprints"
  | "monitoring"
  | "partners"
  | "performance"
  | "publications"
  | "directory"
  | "event-operations"
  | "portal-review";

function sectionForPath(pathname: string): Section {
  if (
    pathname === "/publications" ||
    pathname.startsWith("/publications/") ||
    pathname.startsWith("/learning/reports/")
  ) {
    return "publications";
  }

  if (pathname === "/directory") {
    return "directory";
  }

  if (pathname === "/partners") {
    return "partners";
  }

  if (
    pathname === "/performance" ||
    pathname.startsWith("/performance/")
  ) {
    return "performance";
  }

  // Hub Monitoring dan semua tool di bawahnya (Smart Patrol, Peta Mitra Pesisir, Data Source MEL).
  if (
    pathname === "/monitoring" ||
    pathname.startsWith("/monitoring/")
  ) {
    return "monitoring";
  }

  if (pathname === "/event-operations") {
    return "event-operations";
  }

  if (
    pathname === "/partner-review" ||
    pathname.startsWith("/partner-review/")
  ) {
    return "portal-review";
  }

  return "sprints";
}

export default function TopNav() {
  const pathname = usePathname();
  const router = useRouter();

  const [activeSection, setActiveSection] =
    useState<Section>(() => sectionForPath(pathname));

  const navRef =
    useRef<HTMLElement | null>(null);

  const sprintsRef =
    useRef<HTMLButtonElement | null>(null);

  const monitoringRef =
    useRef<HTMLButtonElement | null>(null);

  const partnersRef =
    useRef<HTMLButtonElement | null>(null);

  const performanceRef =
    useRef<HTMLButtonElement | null>(null);

  const publicationsRef =
    useRef<HTMLButtonElement | null>(null);

  const directoryRef =
    useRef<HTMLButtonElement | null>(null);

  const eventOperationsRef =
    useRef<HTMLButtonElement | null>(null);

  const portalReviewRef =
    useRef<HTMLButtonElement | null>(null);

  const pillRef =
    useRef<HTMLSpanElement | null>(null);

  function movePill(section: Section) {
    const nav = navRef.current;
    const pill = pillRef.current;

    if (!nav || !pill) {
      return;
    }

    let target: HTMLButtonElement | null = null;

    if (section === "sprints") {
      target = sprintsRef.current;
    }

    if (section === "monitoring") {
      target = monitoringRef.current;
    }

    if (section === "partners") {
      target = partnersRef.current;
    }

    if (section === "performance") {
      target = performanceRef.current;
    }

    if (section === "publications") {
      target = publicationsRef.current;
    }

    if (section === "directory") {
      target = directoryRef.current;
    }

    if (section === "event-operations") {
      target = eventOperationsRef.current;
    }

    if (section === "portal-review") {
      target = portalReviewRef.current;
    }

    if (!target) {
      return;
    }

    // offsetLeft tetap benar walau menu sedang tergeser di layar sempit.
    const left = target.offsetLeft;

    pill.style.width =
      `${target.offsetWidth}px`;

    pill.style.transform =
      `translateX(${left}px)`;

    nav.scrollLeft =
      left - (nav.clientWidth - target.offsetWidth) / 2;
  }

  /*
   * Determine active section from current URL.
   * Derived during render (not in an effect) to avoid cascading renders.
   */
  const [prevPathname, setPrevPathname] =
    useState(pathname);

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setActiveSection(sectionForPath(pathname));
  }

  /*
   * Move pill whenever active section changes.
   */
  useLayoutEffect(() => {
    movePill(activeSection);
  }, [activeSection]);

  /*
   * Recalculate pill position on resize.
   */
  useEffect(() => {
    function handleResize() {
      movePill(activeSection);
    }

    window.addEventListener(
      "resize",
      handleResize
    );

    return () => {
      window.removeEventListener(
        "resize",
        handleResize
      );
    };
  }, [activeSection]);

  /*
   * Sprints (beranda)
   */
  function goToSprints() {
    setActiveSection("sprints");

    if (pathname === "/") {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

      return;
    }

    router.push("/");
  }

  /*
   * Monitoring
   */
  function goToMonitoring() {
    setActiveSection("monitoring");
    router.push("/monitoring");
  }

  /*
   * Partners
   */
  function goToPartners() {
    setActiveSection("partners");
    router.push("/partners");
  }

  /*
   * Performance (dibuka di Value for Money; Performa Mitra lewat tab PerformanceTabs)
   */
  function goToPerformance() {
    setActiveSection("performance");
    router.push("/performance/value-for-money");
  }

  /*
   * Publications
   */
  function goToPublications() {
    setActiveSection("publications");
    router.push("/publications");
  }

  /*
   * Directory
   */
  function goToDirectory() {
    setActiveSection("directory");
    router.push("/directory");
  }

  /*
   * Event Operations
   */
  function goToEventOperations() {
    // External Apps Script: open in a new tab, keep the current page and active section.
    window.open(EVENT_OPERATIONS_URL, "_blank", "noopener,noreferrer");
  }

  /*
   * Portal Review
   */
  function goToPortalReview() {
    setActiveSection("portal-review");
    router.push("/partner-review");
  }

  return (
    <div className="sticky top-0 z-50 border-b border-white/10 bg-[#004B5C]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-4 sm:px-6 lg:px-8">

        {/* Brand: logo utama resmi. unoptimized: berkas di balik login, diminta langsung oleh browser. */}
        <Image
          src="/pi-logo-lockup-white.png"
          alt="Yayasan Planet Indonesia"
          width={87}
          height={40}
          priority
          unoptimized
          className="hidden h-10 w-auto shrink-0 md:block"
        />

        {/* Navigation */}
        <nav
          ref={navRef}
          className="relative flex max-w-full items-center overflow-x-auto rounded-full bg-white/10 p-1 [scrollbar-width:none]"
        >
          {/* Sliding pill */}
          <span
            ref={pillRef}
            className="absolute bottom-1 left-0 top-1 rounded-full bg-[#F7F0EC] shadow-sm transition-all duration-300 ease-out"
          />

          {/* Sprints (beranda; dulu Overview + Sprints) */}
          <button
            ref={sprintsRef}
            type="button"
            onClick={goToSprints}
            className={`relative z-10 whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold lg:max-xl:px-2 lg:max-xl:text-[13px] transition ${
              activeSection === "sprints"
                ? "text-[#004B5C]"
                : "text-white/75 hover:text-white"
            }`}
          >
            Sprints
          </button>

          {/* Monitoring */}
          <button
            ref={monitoringRef}
            type="button"
            onClick={goToMonitoring}
            className={`relative z-10 whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold lg:max-xl:px-2 lg:max-xl:text-[13px] transition ${
              activeSection === "monitoring"
                ? "text-[#004B5C]"
                : "text-white/75 hover:text-white"
            }`}
          >
            Monitoring
          </button>

          {/* Programs */}
          <span className="relative z-10 whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold lg:max-xl:px-2 lg:max-xl:text-[13px] text-white/50">
            Programs
          </span>

          {/* Partners */}
          <button
            ref={partnersRef}
            type="button"
            onClick={goToPartners}
            className={`relative z-10 whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold lg:max-xl:px-2 lg:max-xl:text-[13px] transition ${
              activeSection === "partners"
                ? "text-[#004B5C]"
                : "text-white/75 hover:text-white"
            }`}
          >
            Partners
          </button>

          {/* Performance */}
          <button
            ref={performanceRef}
            type="button"
            onClick={goToPerformance}
            className={`relative z-10 whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold lg:max-xl:px-2 lg:max-xl:text-[13px] transition ${
              activeSection === "performance"
                ? "text-[#004B5C]"
                : "text-white/75 hover:text-white"
            }`}
          >
            Performance
          </button>

          {/* Publications */}
          <button
            ref={publicationsRef}
            type="button"
            onClick={goToPublications}
            className={`relative z-10 whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold lg:max-xl:px-2 lg:max-xl:text-[13px] transition ${
              activeSection === "publications"
                ? "text-[#004B5C]"
                : "text-white/75 hover:text-white"
            }`}
          >
            Publications
          </button>

          {/* Directory */}
          <button
            ref={directoryRef}
            type="button"
            onClick={goToDirectory}
            className={`relative z-10 whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold lg:max-xl:px-2 lg:max-xl:text-[13px] transition ${
              activeSection === "directory"
                ? "text-[#004B5C]"
                : "text-white/75 hover:text-white"
            }`}
          >
            Directory
          </button>

          {/* Event Operations */}
          <button
            ref={eventOperationsRef}
            type="button"
            onClick={goToEventOperations}
            className={`relative z-10 whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold lg:max-xl:px-2 lg:max-xl:text-[13px] transition ${
              activeSection === "event-operations"
                ? "text-[#004B5C]"
                : "text-white/75 hover:text-white"
            }`}
          >
            Event Operations ↗
          </button>

          {/* Portal Review */}
          <button
            ref={portalReviewRef}
            type="button"
            onClick={goToPortalReview}
            className={`relative z-10 whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold lg:max-xl:px-2 lg:max-xl:text-[13px] transition ${
              activeSection === "portal-review"
                ? "text-[#004B5C]"
                : "text-white/75 hover:text-white"
            }`}
          >
            Portal Review
          </button>
        </nav>
      </div>
    </div>
  );
}