import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

type Holiday = {
  date: string;
  day: string;
  name: string;
  type: "holiday" | "leave";
};

type ApiResponse = {
  success: boolean;
  data: Holiday[];
  meta: {
    total: number;
    total_holidays: number;
    total_leave: number;
    year: number;
    month?: number;
  };
};

const MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
];
// Monday-first to match the calendar layout
const DOW_MON_FIRST = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const YEARS = [2025, 2026, 2027, 2028];

function parseLocal(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function diffDays(date: Date) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((date.getTime() - today.getTime()) / 86400000);
}

function relativeLabel(diff: number) {
  if (diff < 0) return `${Math.abs(diff)} hari lalu`;
  if (diff === 0) return "Hari ini";
  if (diff === 1) return "Besok";
  return `${diff} hari lagi`;
}

async function getHolidays(year: number, month?: number): Promise<Holiday[]> {
  const qs = month ? `year=${year}&month=${month}` : `year=${year}`;
  const res = await fetch(
    `https://tanggalmerah.upset.dev/api/holidays?${qs}`,
    { cache: "no-store" },
  );
  if (!res.ok) throw new Error(`API ${res.status}`);
  const json = (await res.json()) as ApiResponse;
  return json.data ?? [];
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ year?: string; month?: string; day?: string; scope?: string }>;
}) {
  const { year: rawYear, month: rawMonth, day: rawDay, scope: rawScope } =
    await searchParams;

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  const currentDay = now.getDate();

  const defaultYear = YEARS.includes(currentYear) ? currentYear : 2027;
  const year = YEARS.includes(Number(rawYear)) ? Number(rawYear) : defaultYear;

  const monthNum = Number(rawMonth);
  const month =
    Number.isInteger(monthNum) && monthNum >= 1 && monthNum <= 12
      ? monthNum
      : year === currentYear
        ? currentMonth
        : 1;

  const scope = rawScope === "year" ? "year" : "month";

  const dayNum = Number(rawDay);
  const day =
    scope === "month" && Number.isInteger(dayNum) && dayNum >= 1 && dayNum <= 31
      ? dayNum
      : undefined;

  let holidays: Holiday[] = [];
  let error = false;
  try {
    // Always fetch full year when scope is 'year', or just the month when scope is 'month'
    holidays = await getHolidays(year, scope === "month" ? month : undefined);
  } catch {
    error = true;
  }

  // Filter for the right-hand detail list
  const filtered = holidays.filter((h) =>
    day ? parseLocal(h.date).getDate() === day : true,
  );

  // Map holidays by YYYY-MM-DD for the calendar grid
  const byDate = new Map<string, Holiday[]>();
  for (const h of holidays) {
    const list = byDate.get(h.date) ?? [];
    list.push(h);
    byDate.set(h.date, list);
  }

  // Calendar grid calculations (Monday-first)
  const daysInMonth = new Date(year, month, 0).getDate();
  const prevMonthDays = new Date(year, month - 1, 0).getDate();
  const firstDowSunFirst = new Date(year, month - 1, 1).getDay();
  const leadingEmpty = (firstDowSunFirst + 6) % 7; // 0 = Mon, 6 = Sun
  const totalCells = Math.ceil((leadingEmpty + daysInMonth) / 7) * 7;
  const trailingDays = totalCells - (leadingEmpty + daysInMonth);

  const buildHref = (patch: {
    year?: number;
    month?: number;
    day?: number | null;
    scope?: "month" | "year";
  }) => {
    const nextYear = patch.year ?? year;
    const nextMonth = patch.month ?? month;
    const nextScope = patch.scope ?? scope;
    const p = new URLSearchParams({
      year: String(nextYear),
      month: String(nextMonth),
    });
    if (nextScope === "year") p.set("scope", "year");
    const nextDay =
      patch.day === undefined
        ? patch.month === undefined && patch.year === undefined && patch.scope === undefined
          ? day
          : undefined
        : patch.day ?? undefined;
    if (nextDay && nextScope === "month") p.set("day", String(nextDay));
    return `/?${p}`;
  };

  // Prev / Next month navigation
  const prevMonth = month === 1 ? 12 : month - 1;
  const prevYear = month === 1 ? year - 1 : year;
  const canGoPrev = YEARS.includes(prevYear);

  const nextMonth = month === 12 ? 1 : month + 1;
  const nextYear = month === 12 ? year + 1 : year;
  const canGoNext = YEARS.includes(nextYear);

  return (
    <div className="min-h-screen bg-[#F8F9FB] text-slate-800 antialiased selection:bg-orange-100 selection:text-orange-900 dark:bg-[#09090B] dark:text-zinc-100 dark:selection:bg-orange-900/40 dark:selection:text-orange-200">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-zinc-800/80 dark:bg-[#09090B]/90">
        <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex items-baseline gap-2.5"
          >
            <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              wey<span className="text-orange-500">·</span>libur
            </span>
            <span className="hidden text-xs font-medium text-slate-400 sm:inline">
              Kalender Libur Indonesia
            </span>
          </Link>

          <ThemeToggle />
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {error ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs">
            <p className="text-base font-semibold text-slate-900">
              Data libur tidak bisa dimuat
            </p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
              Sumber data sedang tidak tersedia. Coba muat ulang beberapa saat lagi.
            </p>
            <a
              href="/"
              className="mt-5 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Muat ulang
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            {/* LEFT: Calendar Card */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-colors duration-200 sm:p-6 lg:col-span-7 xl:col-span-8 dark:border-zinc-800/90 dark:bg-[#111113] dark:shadow-none">
              {/* Calendar Header */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-zinc-100">
                    {MONTHS[month - 1]} {year}
                  </h1>
                  <div className="flex items-center gap-1">
                    {canGoPrev ? (
                      <Link
                        href={buildHref({ year: prevYear, month: prevMonth, day: null })}
                        scroll={false}
                        aria-label="Bulan sebelumnya"
                        className="flex size-8 items-center justify-center rounded-lg text-orange-500 transition-all duration-200 ease-out hover:bg-orange-50 active:scale-95 dark:hover:bg-orange-950/40"
                      >
                        <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                        </svg>
                      </Link>
                    ) : (
                      <span className="flex size-8 items-center justify-center text-slate-300">
                        <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                        </svg>
                      </span>
                    )}
                    {canGoNext ? (
                      <Link
                        href={buildHref({ year: nextYear, month: nextMonth, day: null })}
                        scroll={false}
                        aria-label="Bulan berikutnya"
                        className="flex size-8 items-center justify-center rounded-lg text-orange-500 transition-all duration-200 ease-out hover:bg-orange-50 active:scale-95 dark:hover:bg-orange-950/40"
                      >
                        <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                      </Link>
                    ) : (
                      <span className="flex size-8 items-center justify-center text-slate-300">
                        <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                      </span>
                    )}
                  </div>
                </div>

                <Link
                  href={buildHref({
                    year: defaultYear,
                    month: currentMonth,
                    day: null,
                    scope: "month",
                  })}
                  scroll={false}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition-all duration-200 ease-out hover:bg-slate-50 active:scale-95 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  Hari ini
                </Link>
              </div>

              {/* Day of Week Headers */}
              <div className="mt-6 grid grid-cols-7 gap-2 text-right text-xs font-semibold text-slate-400">
                {DOW_MON_FIRST.map((d) => (
                  <div key={d} className="px-2 py-1">
                    {d}
                  </div>
                ))}
              </div>

              {/* Calendar Grid */}
              <div
                key={`grid-${year}-${month}`}
                className="animate-wl-fade-up mt-1 grid grid-cols-7 gap-2"
              >
                {/* Leading overflow days */}
                {Array.from({ length: leadingEmpty }, (_, i) => {
                  const d = prevMonthDays - leadingEmpty + i + 1;
                  return (
                    <div
                      key={`prev-${d}`}
                      className="flex min-h-[56px] items-start justify-end rounded-xl p-2 sm:min-h-[68px]"
                    >
                      <span className="text-xs font-medium text-slate-300 tabular-nums dark:text-zinc-700">
                        {String(d).padStart(2, "0")}
                      </span>
                    </div>
                  );
                })}

                {/* Current month days */}
                {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((d) => {
                  const tanggal = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
                  const dayHolidays = byDate.get(tanggal) ?? [];
                  const isToday =
                    year === currentYear && month === currentMonth && d === currentDay;
                  const isSelected = day === d;
                  const firstHoliday = dayHolidays[0];

                  const isHoliday = firstHoliday?.type === "holiday";
                  const isLeave = firstHoliday?.type === "leave";

                  return (
                    <Link
                      key={d}
                      href={buildHref({
                        scope: "month",
                        day: isSelected ? null : d,
                      })}
                      scroll={false}
                      title={dayHolidays.map((h) => h.name).join(", ") || undefined}
                      className={`group flex min-h-[56px] items-start justify-end rounded-xl p-2 transition-all sm:min-h-[68px] ${
                        isSelected
                          ? "bg-orange-50 ring-2 ring-orange-500 dark:bg-orange-950/30"
                          : isHoliday
                            ? "bg-rose-50 hover:bg-rose-100/80 dark:bg-rose-950/35 dark:hover:bg-rose-950/55"
                            : isLeave
                              ? "bg-blue-50 hover:bg-blue-100/80 dark:bg-blue-950/35 dark:hover:bg-blue-950/55"
                              : "bg-[#F4F6FA] hover:bg-slate-200/60 dark:bg-zinc-900/70 dark:hover:bg-zinc-800/80"
                      }`}
                    >
                      <span
                        className={`flex size-6 items-center justify-center rounded-full text-xs font-semibold tabular-nums transition-colors ${
                          isToday || isSelected
                            ? "bg-orange-500 text-white"
                            : isHoliday
                              ? "text-rose-600 dark:text-rose-400"
                              : isLeave
                                ? "text-blue-600 dark:text-blue-400"
                                : "text-slate-600 group-hover:text-slate-900 dark:text-zinc-400 dark:group-hover:text-zinc-100"
                        }`}
                      >
                        {String(d).padStart(2, "0")}
                      </span>
                    </Link>
                  );
                })}

                {/* Trailing overflow days */}
                {Array.from({ length: trailingDays }, (_, i) => {
                  const d = i + 1;
                  return (
                    <div
                      key={`next-${d}`}
                      className="flex min-h-[56px] items-start justify-end rounded-xl p-2 sm:min-h-[68px]"
                    >
                      <span className="text-xs font-medium text-slate-300 tabular-nums dark:text-zinc-700">
                        {String(d).padStart(2, "0")}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-6 border-t border-slate-100 pt-5 text-xs font-medium text-slate-600 dark:border-zinc-800/80 dark:text-zinc-400">
                <div className="flex items-center gap-2">
                  <span className="size-2.5 rounded-full bg-rose-500" />
                  <span>Libur Nasional</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="size-2.5 rounded-full bg-blue-500" />
                  <span>Cuti Bersama</span>
                </div>
              </div>
            </section>

            {/* RIGHT: Scrollable Holiday Details Panel */}
            <aside className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-colors duration-200 sm:p-6 lg:col-span-5 xl:col-span-4 dark:border-zinc-800/90 dark:bg-[#111113] dark:shadow-none">
              <div className="flex items-center justify-between gap-2 pb-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-zinc-100">
                    Detail Hari Libur
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    {day
                      ? `${day} ${MONTHS[month - 1]} ${year}`
                      : scope === "year"
                        ? `Seluruh tahun ${year}`
                        : `${MONTHS[month - 1]} ${year}`}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 tabular-nums dark:bg-zinc-800 dark:text-zinc-300">
                    {filtered.length} libur
                  </span>
                </div>
              </div>

              {/* Scrollable List */}
              <div
                key={`list-${year}-${month}-${day ?? "all"}`}
                className="animate-wl-fade-up max-h-[480px] space-y-3 overflow-y-auto pr-1.5 lg:max-h-[calc(100vh-220px)] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-200 dark:[&::-webkit-scrollbar-thumb]:bg-zinc-800 [&::-webkit-scrollbar-track]:bg-transparent"
              >
                {filtered.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 py-12 text-center">
                    <p className="text-sm font-medium text-slate-600">
                      Tidak ada hari libur
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {day
                        ? `Tidak ada tanggal merah pada ${day} ${MONTHS[month - 1]} ${year}.`
                        : `Tidak ada data libur untuk periode ini.`}
                    </p>
                  </div>
                ) : (
                  filtered.map((h) => {
                    const d = parseLocal(h.date);
                    const diff = diffDays(d);
                    const isHoliday = h.type === "holiday";

                    return (
                      <div
                        key={h.date + h.name}
                        className="flex items-start gap-4 rounded-xl border border-slate-200/80 bg-white p-4 transition-all hover:border-slate-300 hover:shadow-2xs dark:border-zinc-800 dark:bg-zinc-900/60 dark:hover:border-zinc-700"
                      >
                        {/* Left Date Box */}
                        <div className="w-11 shrink-0 text-center">
                          <span className="block text-2xl leading-none font-bold text-slate-800 tabular-nums dark:text-zinc-100">
                            {String(d.getDate()).padStart(2, "0")}
                          </span>
                          <span className="mt-1 block text-[11px] font-semibold tracking-wider text-slate-400 uppercase dark:text-zinc-500">
                            {h.day.slice(0, 3)}
                          </span>
                        </div>

                        {/* Right Details */}
                        <div className="min-w-0 flex-1">
                          <h3 className="text-[15px] leading-snug font-semibold text-slate-900 dark:text-zinc-100">
                            {h.name}
                          </h3>
                          <div className="mt-2.5 flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                                isHoliday
                                  ? "bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400"
                                  : "bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400"
                              }`}
                            >
                              {isHoliday ? "Libur Nasional" : "Cuti Bersama"}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-zinc-800 dark:text-zinc-300">
                              <svg className="size-3 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              {relativeLabel(diff)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
