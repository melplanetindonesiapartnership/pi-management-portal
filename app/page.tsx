"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import TopNav from "./components/TopNav";

type Task = {
  id: string;
  name: string;
  description: string;
  assignedTo: string[];
  subtaskAssignedTo: string[];
  status: string;
  progress: number | null;
  priority: string | null;
  sprint: string | null;
  startDate: string | null;
  dueDate: string | null;
  subtaskCount: number;
  lastEdited: string;
};

type Subtask = {
  id: string;
  name: string;
  assignedTo: string[];
  done: boolean;
  dueDate: string | null;
  notes: string;
  lastEdited: string;
};

type SubtaskResponse = {
  success: boolean;
  taskId: string;
  count: number;
  completedCount: number;
  remainingCount: number;
  subtasks: Subtask[];
};

const statusTone: Record<string, string> = {
  "Not started":
    "bg-black/5 text-black/65",

  "In progress":
    "bg-[#004B5C] text-white",

  QA:
    "bg-[#FFB432] text-black",

  Done:
    "bg-[#004B5C]/10 text-[#004B5C]",

  Cancelled:
    "bg-black/5 text-black/65",
};

function formatDate(
  dateString: string | null
) {
  if (!dateString) {
    return "—";
  }

  const date = new Date(
    `${dateString}T00:00:00`
  );

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat(
    "en-GB",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  ).format(date);
}

function formatLastEdited(
  dateString: string | null
) {
  if (!dateString) {
    return "—";
  }

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleString(
    "en-GB",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }
  );
}

function normalizedProgress(
  progress: number | null
) {
  if (
    progress === null ||
    Number.isNaN(progress)
  ) {
    return null;
  }

  return Math.max(
    0,
    Math.min(progress, 100)
  );
}

function isValidDate(
  dateString: string | null
) {
  if (!dateString) {
    return false;
  }

  const date = new Date(
    `${dateString}T00:00:00`
  );

  return !Number.isNaN(
    date.getTime()
  );
}

function dateValue(
  dateString: string
) {
  return new Date(
    `${dateString}T00:00:00`
  ).getTime();
}

/*
 * Check whether a task overlaps the selected year/month
 */
function taskOverlapsPeriod(
  task: Task,
  yearFilter: string,
  monthFilter: string
): boolean { 
  if (yearFilter === "All Time") {
  return true;
}
 if (
  !isValidDate(task.startDate) ||
  !isValidDate(task.dueDate)
) {
  return true;
}

  const year = Number(yearFilter);

  if (!Number.isInteger(year)) {
    return false;
  }

  const startDate = dateValue(task.startDate!);
  const dueDate = dateValue(task.dueDate!);

  if (startDate > dueDate) {
    return false;
  }

  const periodStart =
    monthFilter === "All Months"
      ? new Date(year, 0, 1).getTime()
      : new Date(
          year,
          Number(monthFilter) - 1,
          1
        ).getTime();

  const periodEndExclusive =
    monthFilter === "All Months"
      ? new Date(year + 1, 0, 1).getTime()
      : new Date(
          year,
          Number(monthFilter),
          1
        ).getTime();

  return (
    startDate < periodEndExclusive &&
    dueDate >= periodStart
  );
}

function startHasPassed(
  startDate: string | null
) {
  if (!isValidDate(startDate)) {
    return false;
  }

  const now = new Date();

  const start = new Date(
    `${startDate}T00:00:00`
  );

  return (
    start.getTime() <=
    now.getTime()
  );
}

function isOverdue(
  task: Task
) {
  if (!isValidDate(task.dueDate)) {
    return false;
  }

  if (
    task.status === "Done" ||
    task.status === "Cancelled"
  ) {
    return false;
  }

  const now = new Date();

  const due = new Date(
    `${task.dueDate}T23:59:59`
  );

  return (
    due.getTime() <
    now.getTime()
  );
}

function isDueWithinDays(
  task: Task,
  days: number
) {
  if (!isValidDate(task.dueDate)) {
    return false;
  }

  if (
    task.status === "Done" ||
    task.status === "Cancelled"
  ) {
    return false;
  }

  const now = new Date();

  const due = new Date(
    `${task.dueDate}T23:59:59`
  );

  const diff =
    (due.getTime() -
      now.getTime()) /
    (1000 * 60 * 60 * 24);

  return (
    diff >= 0 &&
    diff <= days
  );
}

function isCriticalWithoutProgress(
  task: Task
) {
  const progress =
    normalizedProgress(
      task.progress
    );

  return (
    task.priority === "Critical" &&
    progress !== null &&
    progress === 0 &&
    startHasPassed(
      task.startDate
    ) &&
    task.status !== "Done" &&
    task.status !== "Cancelled"
  );
}

function isUnassigned(
  task: Task
) {
  return (
    task.assignedTo.length === 0 &&
    task.status !== "Done" &&
    task.status !== "Cancelled"
  );
}

function attentionReason(
  task: Task
) {
  if (isOverdue(task)) {
    return "overdue";
  }

  if (
    isCriticalWithoutProgress(
      task
    )
  ) {
    return "critical-no-progress";
  }

  if (
    isDueWithinDays(
      task,
      7
    )
  ) {
    return "due-soon";
  }

  if (isUnassigned(task)) {
    return "unassigned";
  }

  return null;
}

function addDays(
  date: Date,
  days: number
) {
  const result = new Date(date);

  result.setDate(
    result.getDate() + days
  );

  return result;
}

function startOfMonth(
  date: Date
) {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    1
  );
}

function addMonths(
  date: Date,
  months: number
) {
  return new Date(
    date.getFullYear(),
    date.getMonth() + months,
    1
  );
}

function monthLabel(
  date: Date
) {
  return new Intl.DateTimeFormat(
    "en-GB",
    {
      month: "short",
      year: "numeric",
    }
  ).format(date);
}
type NavigationItem = {
  id: string;
  label: string;
};

const navigationItems: NavigationItem[] = [
  { id: "overview", label: "Summary" },
  { id: "attention-required", label: "Needs attention" },
  { id: "active-work", label: "Active work" },
  { id: "monitoring-timeline", label: "Timeline" },
  { id: "next-sprint", label: "Next sprint" },
  { id: "backlog", label: "Backlog" },
  { id: "completed-tasks", label: "Completed" },
];

export default function Home() {
  const [tasks, setTasks] =
    useState<Task[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [lastSynced, setLastSynced] =
    useState<Date | null>(null);

  const [activeSection, setActiveSection] =
    useState<string>("overview");

  const sectionNavRef = useRef<HTMLElement | null>(null);

  // Bagian yang diklik tetap ditandai sampai pengguna menggulir sendiri:
  // bagian terbawah tidak selalu bisa mencapai tepi atas layar.
  const clickedSectionRef = useRef(false);

  /* Search / Filters */
  const [searchQuery, setSearchQuery] =
    useState("");

  const [picFilter, setPicFilter] =
    useState("All PIC");

  const [
    statusFilter,
    setStatusFilter,
  ] = useState("All Status");

  const [
    priorityFilter,
    setPriorityFilter,
  ] = useState("All Priority");
  
  /* Year & Month Filters */
const [yearFilter, setYearFilter] = useState(
  String(new Date().getFullYear())
);

const [monthFilter, setMonthFilter] = useState(
  "All Months"
);
  /*
 * Global PIC Filter
 */
const picFilteredTasks = useMemo(() => {
  if (picFilter === "All PIC") {
    return tasks;
  }

  return tasks.filter(
    (task) =>
      task.assignedTo.includes(picFilter) ||
      task.subtaskAssignedTo.includes(picFilter)
  );
}, [tasks, picFilter]);
  
/*
 * Global Period Filter
 */
const periodFilteredTasks = useMemo(() => {
  return picFilteredTasks.filter((task) =>
    taskOverlapsPeriod(
      task,
      yearFilter,
      monthFilter
    )
  );
}, [
  picFilteredTasks,
  yearFilter,
  monthFilter,
]);

/*
 * Active Sprint
 */

const activeWork = useMemo(() => {
  return periodFilteredTasks.filter(
    (task) =>
      task.sprint === "Active Sprint" &&
      task.status !== "Cancelled"
  );
}, [periodFilteredTasks]);

  
 /*
 * Next Sprint
 */
const nextSprint = useMemo(() => {
  return periodFilteredTasks.filter(
    (task) =>
      task.sprint === "Next Sprint" &&
      task.status !== "Cancelled"
  );
}, [periodFilteredTasks]);

/*
 * Tasks without sprint
 */
const outsideSprint = useMemo(() => {
  return periodFilteredTasks.filter(
    (task) =>
      (!task.sprint || task.sprint === "") &&
      task.status !== "Cancelled"
  );
}, [periodFilteredTasks]);

  /*
 * Completed and archived tasks
 */
const completedTasks = useMemo(() => {
  return periodFilteredTasks.filter(
    (task) =>
      task.status === "Done" ||
      (
        task.sprint === "Archive" &&
        task.status !== "Cancelled"
      )
  );
}, [periodFilteredTasks]);

 /*
 * Attention
 */
const attentionItems = useMemo(() => {
  return activeWork.filter((task) => {
    const matchesPic =
      picFilter === "All PIC" ||
      task.assignedTo.includes(picFilter) ||
      task.subtaskAssignedTo.includes(picFilter);

    return (
      matchesPic &&
      attentionReason(task) !== null
    );
  })
    // Paling lama terlambat di atas; tanpa tenggat di bawah.
    .sort((a, b) =>
      (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999")
    );
}, [activeWork, picFilter]);

/*
 * Progress
 */
const trackedProgress = useMemo(() => {
  const values = activeWork
    .filter(
      (task) =>
        picFilter === "All PIC" ||
        task.assignedTo.includes(picFilter) ||
        task.subtaskAssignedTo.includes(picFilter)
    )
    .map((task) =>
      normalizedProgress(task.progress)
    )
    .filter(
      (value): value is number =>
        value !== null
    );

  if (values.length === 0) {
    return null;
  }

  const total = values.reduce(
    (sum, value) => sum + value,
    0
  );

  return total / values.length;
}, [activeWork, picFilter]);
  /*
   * Filter options
   */
  const picOptions = useMemo(() => {
  const values = new Set<string>();

  tasks.forEach((task) => {
    if (task.status === "Cancelled") {
      return;
    }

    [
      ...task.assignedTo,
      ...task.subtaskAssignedTo,
    ].forEach((person) => {
      const name = person.trim();

      if (name) {
        values.add(name);
      }
    });
  });

  return Array.from(values).sort((a, b) =>
    a.localeCompare(b)
  );
}, [tasks]);

  /*
 * Available years from task date ranges
 */
const yearOptions = useMemo(() => {
  const years = new Set<number>([
    new Date().getFullYear(),
  ]);

  tasks.forEach((task) => {
    if (
      !isValidDate(task.startDate) ||
      !isValidDate(task.dueDate)
    ) {
      return;
    }

    const startYear = new Date(
      `${task.startDate}T00:00:00`
    ).getFullYear();

    const dueYear = new Date(
      `${task.dueDate}T00:00:00`
    ).getFullYear();

    if (startYear > dueYear) {
      return;
    }

    for (
      let year = startYear;
      year <= dueYear;
      year++
    ) {
      years.add(year);
    }
  });

  return Array.from(years)
    .sort((a, b) => b - a)
    .map(String);
}, [tasks]);
  
  /*
 * Available months
 */
const monthOptions = [
  { value: "01", label: "January" },
  { value: "02", label: "February" },
  { value: "03", label: "March" },
  { value: "04", label: "April" },
  { value: "05", label: "May" },
  { value: "06", label: "June" },
  { value: "07", label: "July" },
  { value: "08", label: "August" },
  { value: "09", label: "September" },
  { value: "10", label: "October" },
  { value: "11", label: "November" },
  { value: "12", label: "December" },
];

  const statusOptions =
    useMemo(() => {
      const values =
        new Set<string>();

      activeWork.forEach(
        (task) => {
          if (task.status) {
            values.add(
              task.status
            );
          }
        }
      );

      return Array.from(
        values
      ).sort((a, b) =>
        a.localeCompare(b)
      );
    }, [activeWork]);

  const priorityOptions =
    useMemo(() => {
      const values =
        new Set<string>();

      activeWork.forEach(
        (task) => {
          if (task.priority) {
            values.add(
              task.priority
            );
          }
        }
      );

      return Array.from(
        values
      ).sort((a, b) =>
        a.localeCompare(b)
      );
    }, [activeWork]);

  /*
   * Search + filters
   */
  const filteredActiveWork =
    useMemo(() => {
      const query =
        searchQuery
          .trim()
          .toLowerCase();

      return activeWork.filter(
        (task) => {
          const searchableText =
            [
              task.name,
              task.description,
              ...task.assignedTo,
              ...task.subtaskAssignedTo,
              task.status,
              task.priority ??
                "",
              task.sprint ??
                "",
            ]
              .join(" ")
              .toLowerCase();

          const matchesSearch =
            query.length === 0 ||
            searchableText.includes(
              query
            );

          const matchesPic =
  picFilter === "All PIC" ||
  task.assignedTo.includes(picFilter) ||
  task.subtaskAssignedTo.includes(picFilter);

          const matchesStatus =
            statusFilter ===
              "All Status" ||
            task.status ===
              statusFilter;

          const matchesPriority =
            priorityFilter ===
              "All Priority" ||
            task.priority ===
              priorityFilter;

          return (
            matchesSearch &&
            matchesPic &&
            matchesStatus &&
            matchesPriority
          );
        }
      );
    }, [
      activeWork,
      searchQuery,
      picFilter,
      statusFilter,
      priorityFilter,
    ]);

  /*
   * Timeline tasks
   * Uses filtered Active Work.
   */
  const timelineTasks =
    useMemo(() => {
      return filteredActiveWork.filter(
        (task) =>
          isValidDate(
            task.startDate
          ) &&
          isValidDate(
            task.dueDate
          )
      );
    }, [filteredActiveWork]);

  /*
   * Timeline tasks without complete dates
   */
  const timelineTasksWithoutDates =
    useMemo(() => {
      return filteredActiveWork.filter(
        (task) =>
          !isValidDate(
            task.startDate
          ) ||
          !isValidDate(
            task.dueDate
          )
      );
    }, [filteredActiveWork]);

  /*
   * Calculate timeline range
   */
  const timelineRange =
    useMemo(() => {
      if (
        timelineTasks.length ===
        0
      ) {
        return null;
      }

      const starts =
        timelineTasks.map(
          (task) =>
            dateValue(
              task.startDate!
            )
        );

      const ends =
        timelineTasks.map(
          (task) =>
            dateValue(
              task.dueDate!
            )
        );

      const minStart =
        new Date(
          Math.min(
            ...starts
          )
        );

      const maxEnd =
        new Date(
          Math.max(
            ...ends
          )
        );

      const start =
        addDays(
          minStart,
          -7
        );

      const end =
        addDays(
          maxEnd,
          7
        );

      return {
        start,
        end,
        startMs:
          start.getTime(),
        endMs:
          end.getTime(),
        totalMs:
          end.getTime() -
          start.getTime(),
      };
    }, [timelineTasks]);

  /*
   * Timeline month segments
   */
  const timelineMonths =
    useMemo(() => {
      if (
        !timelineRange
      ) {
        return [];
      }

      const months: {
        start: Date;
        end: Date;
        label: string;
        left: number;
        width: number;
      }[] = [];

      let cursor =
        startOfMonth(
          timelineRange.start
        );

      while (
        cursor.getTime() <=
        timelineRange.end.getTime()
      ) {
        const nextMonth =
          addMonths(
            cursor,
            1
          );

        const segmentStart =
          new Date(
            Math.max(
              cursor.getTime(),
              timelineRange.startMs
            )
          );

        const segmentEnd =
          new Date(
            Math.min(
              nextMonth.getTime(),
              timelineRange.endMs
            )
          );

        if (
          segmentEnd.getTime() >
          segmentStart.getTime()
        ) {
          const left =
            ((segmentStart.getTime() -
              timelineRange.startMs) /
              timelineRange.totalMs) *
            100;

          const width =
            ((segmentEnd.getTime() -
              segmentStart.getTime()) /
              timelineRange.totalMs) *
            100;

          months.push({
            start:
              segmentStart,
            end: segmentEnd,
            label:
              monthLabel(
                cursor
              ),
            left,
            width,
          });
        }

        cursor =
          nextMonth;
      }

      return months;
    }, [timelineRange]);

  /*
   * Today position
   */
  const todayPosition =
    useMemo(() => {
      if (!timelineRange) {
        return null;
      }

      const now =
        new Date();

      if (
        now.getTime() <
          timelineRange.startMs ||
        now.getTime() >
          timelineRange.endMs
      ) {
        return null;
      }

      return (
        ((now.getTime() -
          timelineRange.startMs) /
          timelineRange.totalMs) *
        100
      );
    }, [timelineRange]);

  /*
   * Load Notion Tasks
   */
  useEffect(() => {
    let mounted = true;

    async function loadTasks() {
      try {
        setLoading(true);
        setError("");

        const response =
          await fetch(
            "/api/notion/tasks",
            {
              cache:
                "no-store",
            }
          );

        if (!response.ok) {
          throw new Error(
            `Failed to load Notion tasks (${response.status})`
          );
        }

        const data =
          await response.json();

        if (
          !data?.success ||
          !Array.isArray(
            data?.tasks
          )
        ) {
          throw new Error(
            data?.error ||
              "Invalid response from Notion API"
          );
        }

        if (!mounted) {
          return;
        }

        setTasks(
          data.tasks
        );

        setLastSynced(
          new Date()
        );
      } catch (err) {
        if (!mounted) {
          return;
        }

        const message =
          err instanceof Error
            ? err.message
            : "Failed to load Notion tasks.";

        setError(message);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadTasks();

    return () => {
      mounted = false;
    };
  }, []);

 function clearFilters() {
  setSearchQuery("");

  setPicFilter("All PIC");

  setYearFilter(
    String(new Date().getFullYear())
  );

  setMonthFilter("All Months");

  setStatusFilter("All Status");

  setPriorityFilter("All Priority");
}

  function scrollToSection(id: string) {
    const element = document.getElementById(id);

    if (!element) {
      return;
    }

    if (element instanceof HTMLDetailsElement) {
      element.open = true;
    }

    clickedSectionRef.current = true;
    setActiveSection(id);
    element.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "start",
    });
  }

  useEffect(() => {
    function releaseClickedSection() {
      clickedSectionRef.current = false;
    }

    function updateActiveSection() {
      if (clickedSectionRef.current) {
        return;
      }

      const activationLine =
        window.scrollY + 150;

      let currentSection =
        navigationItems[0]?.id ?? "overview";

      navigationItems.forEach((item) => {
        const element = document.getElementById(
          item.id
        );

        if (!element) {
          return;
        }

        const elementTop =
          element.getBoundingClientRect().top +
          window.scrollY;

        if (elementTop <= activationLine) {
          currentSection = item.id;
        }
      });

      setActiveSection(currentSection);
    }

    updateActiveSection();

    const userInputs = ["wheel", "touchmove", "keydown", "pointerdown"];
    userInputs.forEach((name) =>
      window.addEventListener(name, releaseClickedSection, { passive: true })
    );

    window.addEventListener(
      "scroll",
      updateActiveSection,
      { passive: true }
    );
    window.addEventListener(
      "resize",
      updateActiveSection
    );

    return () => {
      userInputs.forEach((name) =>
        window.removeEventListener(name, releaseClickedSection)
      );
      window.removeEventListener(
        "scroll",
        updateActiveSection
      );
      window.removeEventListener(
        "resize",
        updateActiveSection
      );
    };
  }, []);

  // Di layar sempit navigasi bagian mendatar; jaga bagian aktif tetap terlihat.
  useEffect(() => {
    const nav = sectionNavRef.current;
    const active = nav?.querySelector<HTMLElement>("[aria-current]");

    if (nav && active) {
      nav.scrollLeft =
        active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2;
    }
  }, [activeSection]);

  const resetNeeded =
    picFilter !== "All PIC" ||
    yearFilter !== String(new Date().getFullYear()) ||
    monthFilter !== "All Months" ||
    searchQuery !== "" ||
    statusFilter !== "All Status" ||
    priorityFilter !== "All Priority";

  // Angka 0 saat memuat atau gagal akan terbaca sebagai data kosong.
  const metric = (value: string | number) =>
    loading ? "…" : error ? "—" : String(value);

  const statusSummary = ["In progress", "QA", "Not started", "Done"]
    .map((status) => ({
      status,
      count: activeWork.filter((task) => task.status === status).length,
    }))
    .filter((item) => item.count > 0)
    .map(({ status, count }) =>
      `${count} ${status === "QA" ? status : status.toLowerCase()}`
    )
    .join(", ");

  const priorityCounts = ["Critical", "High", "Medium", "Low"]
    .map((level) => ({
      level,
      count: activeWork.filter(
        (task) => priorityName(task.priority) === level
      ).length,
    }))
    .filter((item) => item.count > 0);

  return (
    <main className="min-h-screen bg-[#F7F0EC] text-base text-black">
      <TopNav />

      <header className="pi-pattern-band bg-[#004B5C] text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 sm:px-6 md:flex-row md:items-end md:justify-between lg:px-8">
          <h1 className="text-2xl font-semibold tracking-tight text-balance md:text-3xl">
            Scaling and Partnership Sprint
          </h1>

          <p className="text-sm text-white/80" aria-live="polite">
            {loading
              ? "Syncing from Notion…"
              : lastSynced
              ? `Synced from Notion ${formatLastEdited(lastSynced.toISOString())}`
              : "Not synced"}
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:grid lg:grid-cols-[170px_minmax(0,1fr)] lg:gap-10 lg:px-8 lg:py-8">
        <nav
          ref={sectionNavRef}
          aria-label="Page sections"
          className="sticky top-[76px] z-40 -mx-4 -mt-6 mb-6 flex overflow-x-auto border-b border-[#004B5C]/15 bg-[#F7F0EC] px-2 [scrollbar-width:none] sm:-mx-6 sm:px-4 lg:top-24 lg:m-0 lg:block lg:self-start lg:border-b-0 lg:border-l lg:px-0"
        >
          {navigationItems.map((item) => {
            const isActive = activeSection === item.id;

            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? "location" : undefined}
                onClick={() => scrollToSection(item.id)}
                className={`shrink-0 whitespace-nowrap border-b-2 px-3 py-3 text-sm transition-colors focus-visible:-outline-offset-2 lg:-ml-px lg:block lg:w-full lg:border-b-0 lg:border-l-2 lg:py-1.5 lg:pl-4 lg:pr-0 lg:text-left ${focusRing} ${
                  isActive
                    ? "border-[#004B5C] font-semibold text-[#004B5C]"
                    : "border-transparent text-black/65 hover:text-[#004B5C]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="min-w-0 space-y-10">
          {/* RINGKASAN */}
          <section id="overview" className="scroll-mt-36 lg:scroll-mt-24">
            <h2 className="sr-only">Summary</h2>

            <div className="flex flex-wrap items-center gap-2">
              <FilterSelect
                label="PIC"
                value={picFilter}
                onChange={setPicFilter}
                options={[
                  { value: "All PIC", label: "All PIC" },
                  ...picOptions.map(asOption),
                ]}
              />
              <FilterSelect
                label="Year"
                value={yearFilter}
                onChange={(value) => {
                  setYearFilter(value);
                  if (value === "All Time") setMonthFilter("All Months");
                }}
                options={[
                  { value: "All Time", label: "All years" },
                  ...yearOptions.map(asOption),
                ]}
              />
              <FilterSelect
                label="Month"
                value={monthFilter}
                onChange={setMonthFilter}
                disabled={yearFilter === "All Time"}
                options={[
                  { value: "All Months", label: "All months" },
                  ...monthOptions,
                ]}
              />
              {resetNeeded ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className={`rounded-md px-2 py-2 text-sm font-medium text-[#730A2D] hover:underline ${focusRing}`}
                >
                  Reset filters
                </button>
              ) : null}
            </div>

            {error ? (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-[#730A2D]/30 bg-white p-4"
              >
                <p className="font-medium text-[#730A2D]">
                  Unable to load Notion data
                </p>
                <p className="mt-1 text-sm text-black/65">
                  {error} Reload the page to try again.
                </p>
              </div>
            ) : null}

            <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-[#004B5C]/15 bg-[#004B5C]/15 xl:grid-cols-4">
              <Metric
                label="Sprint progress"
                value={metric(
                  trackedProgress === null
                    ? "—"
                    : `${Math.round(trackedProgress)}%`
                )}
                detail="Average across active tasks"
              />
              <Metric
                label="Active tasks"
                value={metric(activeWork.length)}
                detail={loading || error ? "" : statusSummary}
              />
              <Metric
                label="Needs attention"
                value={metric(attentionItems.length)}
                detail="Late, due soon, or no PIC"
                alert={attentionItems.length > 0}
              />
              <Metric
                label="Completed"
                value={metric(completedTasks.length)}
                detail="Done or archived"
              />
            </dl>
          </section>

          {/* PERLU PERHATIAN */}
          <Section
            id="attention-required"
            title="Needs attention"
            aside={loading || error ? undefined : `${attentionItems.length} tasks`}
          >
            {loading ? (
              <ListSkeleton />
            ) : attentionItems.length === 0 ? (
              <EmptyState>
                {error
                  ? "Task data is not available."
                  : "Nothing is late, due within 7 days, or missing a PIC."}
              </EmptyState>
            ) : (
              <ul className={listStyle}>
                {attentionItems.map((task) => (
                  <li
                    key={task.id}
                    className="flex gap-3 px-4 py-3"
                  >
                    <Icon
                      name={attentionReason(task) ?? "unassigned"}
                      className="mt-0.5 text-[#730A2D]"
                    />
                    <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                    <div className="min-w-0">
                      <p className="font-medium text-[#004B5C]">{task.name}</p>
                      <p className="mt-0.5 text-base text-black/65">
                        {people(task.assignedTo)}
                      </p>
                    </div>
                    <p className="shrink-0 text-base sm:text-right">
                      <span className="font-semibold text-[#730A2D]">
                        {attentionLabel(task)}
                      </span>
                      {task.dueDate ? (
                        <span className="ml-2 tabular-nums text-black/65 sm:ml-0 sm:block">
                          Due {formatDate(task.dueDate)}
                        </span>
                      ) : null}
                    </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          {/* TUGAS AKTIF */}
          <Section
            id="active-work"
            title="Active work"
            aside={
              loading || error || priorityCounts.length === 0
                ? undefined
                : priorityCounts
                    .map((item) => `${item.count} ${item.level.toLowerCase()}`)
                    .join(", ") + " priority"
            }
          >
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <div className="relative min-w-0 flex-1 basis-56">
                <Icon
                  name="search"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-black/60"
                />
                <input
                  type="search"
                  name="task-search"
                  autoComplete="off"
                  aria-label="Search active tasks"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search tasks or people…"
                  className={`w-full rounded-md border border-[#004B5C]/20 bg-white py-2 pl-10 pr-3 text-base placeholder:text-black/55 sm:text-sm ${focusRing}`}
                />
              </div>
              <FilterSelect
                label="Status"
                value={statusFilter}
                onChange={setStatusFilter}
                options={[
                  { value: "All Status", label: "All statuses" },
                  ...statusOptions.map(asOption),
                ]}
              />
              <FilterSelect
                label="Priority"
                value={priorityFilter}
                onChange={setPriorityFilter}
                options={[
                  { value: "All Priority", label: "All priorities" },
                  ...priorityOptions.map(asOption),
                ]}
              />
            </div>

            {loading ? (
              <ListSkeleton />
            ) : filteredActiveWork.length === 0 ? (
              <EmptyState>
                {error
                  ? "Task data is not available."
                  : "No active tasks match these filters."}
              </EmptyState>
            ) : (
              <>
                {filteredActiveWork.length !== activeWork.length ? (
                  <p className="mb-2 text-sm text-black/65" aria-live="polite">
                    Showing {filteredActiveWork.length} of {activeWork.length}
                  </p>
                ) : null}
                <div className={listStyle}>
                  {filteredActiveWork.map((task) => (
                    <TaskRow key={task.id} task={task} />
                  ))}
                </div>
              </>
            )}
          </Section>

          {/* TIMELINE */}
          <Section
            id="monitoring-timeline"
            title="Timeline"
            aside={
              timelineTasksWithoutDates.length > 0
                ? `${timelineTasksWithoutDates.length} tasks not shown, start or due date missing`
                : undefined
            }
          >
            {loading ? (
              <ListSkeleton />
            ) : timelineRange ? (
              <div
                role="region"
                aria-label="Task timeline"
                tabIndex={0}
                className={`overflow-x-auto rounded-lg border border-[#004B5C]/15 bg-white p-4 ${focusRing}`}
              >
                <div className="min-w-[680px]">
                  <div className="grid grid-cols-[220px_minmax(0,1fr)] gap-4">
                    <div />
                    <div className="relative h-8 border-b border-[#004B5C]/15">
                      {timelineMonths.map((month) => (
                        <div
                          key={`${month.label}-${month.left}`}
                          className="absolute top-0 h-full overflow-hidden whitespace-nowrap border-l border-[#004B5C]/15 px-2 text-sm text-black/65"
                          style={{
                            left: `${month.left}%`,
                            width: `${month.width}%`,
                          }}
                        >
                          {month.label}
                        </div>
                      ))}
                    </div>
                  </div>

                  {timelineTasks.map((task) => {
                    const left =
                      ((dateValue(task.startDate!) - timelineRange.startMs) /
                        timelineRange.totalMs) *
                      100;
                    const right =
                      ((dateValue(task.dueDate!) - timelineRange.startMs) /
                        timelineRange.totalMs) *
                      100;

                    return (
                      <div
                        key={task.id}
                        className="grid grid-cols-[220px_minmax(0,1fr)] gap-4"
                      >
                        <p
                          className="truncate py-2 text-sm text-[#004B5C]"
                          title={task.name}
                        >
                          {task.name}
                        </p>
                        <div className="relative">
                          {timelineMonths.map((month) => (
                            <div
                              key={month.left}
                              className="absolute inset-y-0 border-l border-[#004B5C]/10"
                              style={{ left: `${month.left}%` }}
                            />
                          ))}
                          <div
                            className={`absolute top-1/2 h-3 -translate-y-1/2 rounded-sm ${
                              timelineTone[task.status] ?? "bg-[#004B5C]"
                            }`}
                            style={{
                              left: `${left}%`,
                              width: `${Math.max(right - left, 1.5)}%`,
                            }}
                            title={`${task.status}, ${formatDate(
                              task.startDate
                            )} to ${formatDate(task.dueDate)}`}
                          />
                          {todayPosition !== null ? (
                            <div
                              className="absolute inset-y-0 w-0.5 bg-[#730A2D]"
                              style={{ left: `${todayPosition}%` }}
                            />
                          ) : null}
                        </div>
                      </div>
                    );
                  })}

                  <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-black/65">
                    {[
                      ["bg-[#004B5C]", "In progress"],
                      [timelineTone["Not started"], "Not started"],
                      [timelineTone.QA, "QA"],
                      [timelineTone.Done, "Done"],
                    ].map(([tone, label]) => (
                      <li key={label} className="flex items-center gap-1.5">
                        <span className={`h-2.5 w-2.5 rounded-sm ${tone}`} />
                        {label}
                      </li>
                    ))}
                    {todayPosition !== null ? (
                      <li className="flex items-center gap-1.5">
                        <span className="h-3 w-0.5 bg-[#730A2D]" />
                        Today
                      </li>
                    ) : null}
                  </ul>
                </div>
              </div>
            ) : (
              <EmptyState>
                No task has both a start date and a due date.
              </EmptyState>
            )}
          </Section>

          {/* DAFTAR LAIN: tertutup secara bawaan */}
          <div className={listStyle}>
            <TaskGroup
              id="next-sprint"
              title="Next sprint"
              tasks={nextSprint}
              ready={!loading && !error}
            />
            <TaskGroup
              id="backlog"
              title="Backlog, no sprint assigned"
              tasks={outsideSprint}
              ready={!loading && !error}
            />
            <TaskGroup
              id="completed-tasks"
              title="Completed and archived"
              tasks={completedTasks}
              ready={!loading && !error}
            />
          </div>

          <p className="text-sm text-black/65">
            This page is read-only. Edit tasks in Notion.
          </p>
        </div>
      </div>
    </main>
  );
}

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#004B5C]";

const listStyle =
  "divide-y divide-[#004B5C]/10 overflow-hidden rounded-lg border border-[#004B5C]/15 bg-white";

const timelineTone: Record<string, string> = {
  "Not started": "bg-black/35",
  QA: "bg-[#FFB432]",
  Done: "bg-[#004B5C]/40",
};

function asOption(value: string) {
  return { value, label: value };
}

function people(names: string[]) {
  return names.length > 0 ? names.join(", ") : "No PIC";
}

function priorityName(priority: string | null) {
  return priority?.replace(" Priority", "") ?? null;
}

function attentionLabel(task: Task) {
  const reason = attentionReason(task);

  if (reason === "overdue") {
    const days = Math.max(
      1,
      Math.floor((Date.now() - dateValue(task.dueDate!)) / 86_400_000)
    );
    return days === 1 ? "1 day late" : `${days} days late`;
  }

  if (reason === "critical-no-progress") return "Critical, no progress";
  if (reason === "due-soon") return "Due within 7 days";
  return "No PIC";
}

function Section({
  id,
  title,
  aside,
  children,
}: {
  id: string;
  title: string;
  aside?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-36 lg:scroll-mt-24">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-xl font-semibold text-[#004B5C]">{title}</h2>
        {aside ? <p className="text-sm text-black/65">{aside}</p> : null}
      </div>
      {children}
    </section>
  );
}

function Metric({
  label,
  value,
  detail,
  alert = false,
}: {
  label: string;
  value: string;
  detail: string;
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
        <span className="mt-1 block text-sm text-black/65">{detail}</span>
      </dd>
    </div>
  );
}

function FilterSelect({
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

function EmptyState({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-lg border border-[#004B5C]/15 bg-white p-4 text-base text-black/65">
      {children}
    </p>
  );
}

function ListSkeleton() {
  return (
    <div className={listStyle} role="status">
      <span className="sr-only">Loading tasks…</span>
      {[0, 1, 2].map((row) => (
        <div key={row} className="px-4 py-4 motion-safe:animate-pulse">
          <div className="h-4 w-2/3 rounded bg-[#004B5C]/10" />
          <div className="mt-2 h-3 w-1/3 rounded bg-[#004B5C]/10" />
        </div>
      ))}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded px-2 py-0.5 text-sm font-medium ${
        statusTone[status] ?? "bg-black/5 text-black/65"
      }`}
    >
      {status === "Done" ? "✓ Done" : status}
    </span>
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
};

function Icon({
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

function Chevron() {
  return (
    <Icon
      name="chevron"
      className="text-black/60 transition-transform group-open:rotate-180 group-aria-expanded:rotate-180"
    />
  );
}

function TaskGroup({
  id,
  title,
  tasks,
  ready,
}: {
  id: string;
  title: string;
  tasks: Task[];
  ready: boolean;
}) {
  return (
    <details id={id} className="group scroll-mt-36 lg:scroll-mt-24">
      <summary
        className={`flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 hover:bg-[#F7F0EC]/60 focus-visible:-outline-offset-2 [&::-webkit-details-marker]:hidden ${focusRing}`}
      >
        <h2 className="font-semibold text-[#004B5C]">{title}</h2>
        <span className="flex items-center gap-3 text-base tabular-nums text-black/65">
          {ready ? tasks.length : "…"}
          <Chevron />
        </span>
      </summary>

      {tasks.length === 0 ? (
        <p className="border-t border-[#004B5C]/10 px-4 py-3 text-base text-black/65">
          {ready ? "No tasks here for the selected filters." : "No data yet."}
        </p>
      ) : (
        <ul className="divide-y divide-[#004B5C]/10 border-t border-[#004B5C]/10">
          {tasks.map((task) => (
            <li
              key={task.id}
              className="flex flex-col gap-1 px-4 py-2.5 text-base sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
            >
              <span className="min-w-0 text-[#004B5C]">{task.name}</span>
              <span className="flex shrink-0 flex-wrap items-baseline gap-x-3 gap-y-1 text-black/65">
                {people(task.assignedTo)}
                {task.dueDate ? (
                  <span className="tabular-nums">{formatDate(task.dueDate)}</span>
                ) : null}
                <StatusBadge status={task.status} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </details>
  );
}

function TaskRow({ task }: { task: Task }) {
  const [open, setOpen] = useState(false);
  const [loadingSubtasks, setLoadingSubtasks] = useState(false);
  const [subtaskError, setSubtaskError] = useState("");
  const [subtaskData, setSubtaskData] = useState<SubtaskResponse | null>(null);

  const progress = normalizedProgress(task.progress);
  const panelId = `task-${task.id}`;

  async function toggle() {
    const willOpen = !open;
    setOpen(willOpen);

    if (
      !willOpen ||
      subtaskData ||
      loadingSubtasks ||
      task.subtaskCount === 0
    ) {
      return;
    }

    try {
      setLoadingSubtasks(true);
      setSubtaskError("");

      const response = await fetch(`/api/notion/tasks/${task.id}/subtasks`, {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(`Failed to load subtasks (${response.status})`);
      }

      const data = await response.json();

      if (!data?.success) {
        throw new Error(data?.error || "Invalid subtask response.");
      }

      setSubtaskData(data);
    } catch (err) {
      setSubtaskError(
        err instanceof Error ? err.message : "Failed to load subtasks."
      );
    } finally {
      setLoadingSubtasks(false);
    }
  }

  return (
    <article>
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={toggle}
          className={`group flex w-full items-center gap-4 px-4 py-3 text-left transition-colors hover:bg-[#F7F0EC]/60 focus-visible:-outline-offset-2 ${focusRing}`}
        >
          <span className="grid min-w-0 flex-1 gap-x-4 gap-y-2 xl:grid-cols-[minmax(0,1fr)_104px_150px_108px_96px] xl:items-center">
            <span className="min-w-0">
              <span className="block font-medium text-[#004B5C]">
                {task.name}
              </span>
              {task.priority ? (
                <span
                  className={`mt-0.5 block text-sm font-normal ${
                    task.priority === "Critical"
                      ? "text-[#730A2D]"
                      : "text-black/65"
                  }`}
                >
                  {priorityName(task.priority)} priority
                </span>
              ) : null}
            </span>

            <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-base font-normal text-black/65 xl:contents">
              <span>
                <StatusBadge status={task.status} />
              </span>
              <span>{people(task.assignedTo)}</span>
              <span
                className={`tabular-nums ${
                  isOverdue(task) ? "font-medium text-[#730A2D]" : ""
                }`}
              >
                {task.dueDate ? formatDate(task.dueDate) : "No due date"}
              </span>
              <span className="tabular-nums text-[#004B5C]">
                {progress === null ? (
                  "No subtasks"
                ) : (
                  <>
                    <span className="sr-only">Progress </span>
                    {Math.round(progress)}%
                    <span className="mt-1 hidden h-1 overflow-hidden rounded-full bg-[#004B5C]/15 xl:block">
                      <span
                        className="block h-full bg-[#004B5C]"
                        style={{ width: `${progress}%` }}
                      />
                    </span>
                  </>
                )}
              </span>
            </span>
          </span>
          <Chevron />
        </button>
      </h3>

      <div
        id={panelId}
        hidden={!open}
        className="border-t border-[#004B5C]/10 bg-[#F7F0EC]/50 px-4 py-4"
      >
        {task.description ? (
          <p className="max-w-3xl text-base leading-7 text-black/75 [overflow-wrap:anywhere]">
            {task.description}
          </p>
        ) : null}

        <p className="mt-2 text-base text-black/65">
          {task.startDate ? `Started ${formatDate(task.startDate)}. ` : ""}
          Last edited {formatLastEdited(task.lastEdited)}.
        </p>

        {loadingSubtasks ? (
          <p role="status" className="mt-4 text-base text-black/65">
            Loading subtasks…
          </p>
        ) : subtaskError ? (
          <p role="alert" className="mt-4 text-base text-[#730A2D]">
            {subtaskError}. Close and open this task to try again.
          </p>
        ) : subtaskData ? (
          <>
            <h4 className="mt-4 text-base font-semibold text-[#004B5C]">
              Subtasks, {subtaskData.completedCount} of {subtaskData.count} done
            </h4>
            <ul className="mt-2 space-y-2">
              {subtaskData.subtasks.map((subtask) => (
                <li key={subtask.id} className="flex gap-3 text-base">
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border text-[11px] leading-none ${
                      subtask.done
                        ? "border-[#004B5C] bg-[#004B5C] text-white"
                        : "border-black/40 bg-white"
                    }`}
                  >
                    {subtask.done ? "✓" : ""}
                  </span>
                  <span className="min-w-0">
                    <span className={subtask.done ? "text-black/65" : ""}>
                      <span className="sr-only">
                        {subtask.done ? "Done: " : "Not done: "}
                      </span>
                      {subtask.name}
                    </span>
                    <span className="block text-black/65">
                      {people(subtask.assignedTo)}
                      {subtask.dueDate
                        ? `, due ${formatDate(subtask.dueDate)}`
                        : ""}
                    </span>
                    {subtask.notes ? (
                      <span className="block text-black/65 [overflow-wrap:anywhere]">
                        {subtask.notes}
                      </span>
                    ) : null}
                  </span>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </div>
    </article>
  );
}
