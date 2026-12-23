export default function Loading() {
  return (
    <div
      className="min-h-screen bg-[#F8F9FB] dark:bg-[#09090B]"
      aria-hidden="true"
    >
      {/* Top Bar Skeleton */}
      <div className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 dark:border-zinc-800/80 dark:bg-[#09090B]/90">
        <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="h-5 w-32 animate-pulse rounded-md bg-slate-200 dark:bg-zinc-800" />
          <div className="size-9 animate-pulse rounded-lg bg-slate-200 dark:bg-zinc-800" />
        </div>
      </div>

      {/* Main Content Skeleton */}
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left Calendar Skeleton */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 lg:col-span-7 xl:col-span-8 dark:border-zinc-800/90 dark:bg-[#111113]">
            <div className="flex items-center gap-3">
              <div className="h-7 w-40 animate-pulse rounded-md bg-slate-200 dark:bg-zinc-800" />
              <div className="h-8 w-16 animate-pulse rounded-lg bg-slate-100 dark:bg-zinc-900" />
              <div className="h-8 w-16 animate-pulse rounded-lg bg-slate-100 dark:bg-zinc-900" />
            </div>

            <div className="mt-7 grid grid-cols-7 gap-2">
              {Array.from({ length: 35 }, (_, i) => (
                <div
                  key={i}
                  className="h-[56px] animate-pulse rounded-xl bg-slate-100 sm:h-[68px] dark:bg-zinc-900/70"
                />
              ))}
            </div>
          </div>

          {/* Right Detail Panel Skeleton */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 lg:col-span-5 xl:col-span-4 dark:border-zinc-800/90 dark:bg-[#111113]">
            <div className="flex items-center justify-between pb-4">
              <div className="space-y-2">
                <div className="h-5 w-32 animate-pulse rounded bg-slate-200 dark:bg-zinc-800" />
                <div className="h-3 w-24 animate-pulse rounded bg-slate-100 dark:bg-zinc-900" />
              </div>
              <div className="h-6 w-14 animate-pulse rounded-full bg-slate-100 dark:bg-zinc-800" />
            </div>

            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="flex items-start gap-4 rounded-xl border border-slate-200/80 p-4 dark:border-zinc-800"
                >
                  <div className="h-10 w-10 shrink-0 animate-pulse rounded-md bg-slate-100 dark:bg-zinc-800" />
                  <div className="flex-1 space-y-2.5">
                    <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200 dark:bg-zinc-800" />
                    <div className="flex gap-2">
                      <div className="h-5 w-24 animate-pulse rounded-md bg-slate-100 dark:bg-zinc-800" />
                      <div className="h-5 w-20 animate-pulse rounded-md bg-slate-100 dark:bg-zinc-800" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
