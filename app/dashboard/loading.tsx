import { Skeleton } from '@/components/ui/Skeleton';

export default function DashboardLoading(): React.ReactElement {
  return (
    <div className="min-h-screen">
      <div className="border-b border-gray-200 bg-white h-14" />
      <main className="mx-auto max-w-2xl px-4 py-8 space-y-4">
        <Skeleton className="h-7 w-36" />

        {/* Mood trend chart skeleton */}
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
          <Skeleton className="mb-4 h-4 w-24" />
          <div className="flex items-end gap-2 h-24">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className={`flex-1 rounded-t animate-pulse bg-gray-200`} style={{ height: `${40 + i * 6}%` }} />
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {/* Completed tasks skeleton */}
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200 space-y-3">
            <Skeleton className="h-4 w-36" />
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-4 w-full" />
            ))}
          </div>
          {/* AI card skeleton */}
          <div className="rounded-2xl bg-indigo-50 p-6 ring-1 ring-indigo-100 space-y-3">
            <Skeleton className="h-4 w-28 bg-indigo-200" />
            <Skeleton className="h-3 w-20 bg-indigo-100" />
            <Skeleton className="h-16 w-full bg-indigo-100" />
            <Skeleton className="h-9 w-36 bg-indigo-200" />
          </div>
        </div>
      </main>
    </div>
  );
}
