import { Skeleton } from '@/components/ui/Skeleton';

export default function CheckInLoading(): React.ReactElement {
  return (
    <div className="min-h-screen">
      <div className="border-b border-gray-200 bg-white h-14" />
      <main className="mx-auto max-w-lg px-4 py-8">
        <div className="mb-6 space-y-2">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-4 w-24" />
        </div>
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200 space-y-6">
          <Skeleton className="h-4 w-40" />
          <div className="flex gap-2">
            {Array.from({ length: 10 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-12 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-6 w-full rounded-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
      </main>
    </div>
  );
}
